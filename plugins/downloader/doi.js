// plugins/downloader/doi.js — unduh paper via DOI/arXiv (OpenAlex/Crossref → arXiv → sci-hub).
import fs from 'fs';
import os from 'os';
import path from 'path';
import {
  parseDoi,
  buildOpenAlexUrl,
  pickPdfFromOpenAlex,
  resolveSciHubPdf,
  downloadVariants
} from '../../lib/doi.js';

const MAX_BYTES = 60 * 1024 * 1024;
const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36';
const ARXIV_PDF = (id) => `https://arxiv.org/pdf/${id}`;
const ARXIV_ABS = (id) => `https://arxiv.org/abs/${id}`;
const DOI_LINK = (doi) => `https://doi.org/${doi}`;

async function getJson(url) {
  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': UA },
      signal: AbortSignal.timeout(20000)
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

function metaFromOpenAlex(d) {
  if (!d) return null;
  return {
    title: d.title || d.display_name || '',
    year: d.publication_year || '',
    authors: (d.authorships || [])
      .map((a) => a.author?.display_name)
      .filter(Boolean)
      .slice(0, 3)
  };
}

async function metaFromCrossref(doi) {
  const d = await getJson(`https://api.crossref.org/works/${doi}`);
  const m = d?.message;
  if (!m) return null;
  return {
    title: Array.isArray(m.title) ? m.title[0] || '' : m.title || '',
    year: m.issued?.['date-parts']?.[0]?.[0] || '',
    authors: (m.author || [])
      .map((a) => [a.given, a.family].filter(Boolean).join(' '))
      .filter(Boolean)
      .slice(0, 3)
  };
}

async function downloadPdf(url, dest, tu) {
  let res = null;
  for (const candidate of downloadVariants(url)) {
    res = await fetch(candidate, {
      headers: { 'User-Agent': UA },
      redirect: 'follow',
      signal: AbortSignal.timeout(60000)
    });
    if (res.ok) break;
  }
  if (!res || !res.ok) throw new Error(tu('doi.download_failed', { source: new URL(url).host }));

  const len = Number(res.headers.get('content-length') || 0);
  if (len > MAX_BYTES)
    throw new Error(tu('doi.too_large', { max: Math.floor(MAX_BYTES / 1024 / 1024) }));

  // Bun.write menerima Response dan men-stream body ke disk (bukan buffer penuh).
  await Bun.write(dest, res);
  const size = fs.statSync(dest).size;
  if (size > MAX_BYTES)
    throw new Error(tu('doi.too_large', { max: Math.floor(MAX_BYTES / 1024 / 1024) }));

  const head = Buffer.alloc(5);
  const fd = fs.openSync(dest, 'r');
  try {
    fs.readSync(fd, head, 0, 5, 0);
  } finally {
    fs.closeSync(fd);
  }
  if (head.toString('latin1') !== '%PDF-') throw new Error(tu('doi.not_pdf'));
}

const handler = async (m, { client, from, text, usedPrefix, command, reply, tu }) => {
  let input = (text || '').trim();
  if (!input && m.quoted) input = (m.quoted.text || m.quoted.caption || '').trim();

  const prefix = usedPrefix || '.';
  if (!input) return reply(tu('doi.no_input', { prefix, cmd: command }));

  const parsed = parseDoi(input);
  if (!parsed) return reply(tu('doi.invalid', { input: input.slice(0, 80) }));

  const { type, value } = parsed;

  let pdfUrl = null;
  let source = '';
  let meta = null;

  if (type === 'arxiv') {
    pdfUrl = ARXIV_PDF(value);
    source = 'arXiv';
  } else {
    const oa = await getJson(buildOpenAlexUrl(value));
    meta = metaFromOpenAlex(oa);
    pdfUrl = pickPdfFromOpenAlex(oa);
    if (pdfUrl) source = 'OpenAlex';

    if (!pdfUrl) {
      try {
        const found = await resolveSciHubPdf(value, { headers: { 'User-Agent': UA } });
        pdfUrl = found.url;
        source = found.mirror;
      } catch {
        if (!oa) return reply(tu('doi.not_found', { doi: value }));
        const title = meta?.title || (await metaFromCrossref(value))?.title || '';
        return reply(
          tu('doi.no_pdf', {
            doi: value,
            link: title ? `${DOI_LINK(value)}\n📄 ${title}` : DOI_LINK(value)
          })
        );
      }
    }
    if (!meta) meta = await metaFromCrossref(value);
  }

  const tmp = path.join(
    os.tmpdir(),
    `doi-${Date.now()}-${Math.random().toString(36).slice(2)}.pdf`
  );
  try {
    try {
      await downloadPdf(pdfUrl, tmp, tu);
    } catch (err) {
      return reply(err?.message || tu('doi.download_failed', { source: new URL(pdfUrl).host }));
    }

    const authors = meta?.authors?.length
      ? tu('doi.authors', { authors: meta.authors.join(', ') })
      : '';
    const caption = tu('doi.caption', {
      title: meta?.title || value,
      id: value,
      year: meta?.year || '-',
      authors,
      source,
      link: type === 'arxiv' ? ARXIV_ABS(value) : DOI_LINK(value)
    });
    const fileName = `${(meta?.title || value).replace(/[\\/:*?"<>|]/g, '_').slice(0, 80)}.pdf`;

    await client.sendMessage(
      from,
      {
        document: tmp,
        mimetype: 'application/pdf',
        fileName,
        caption
      },
      { quoted: { key: m.key } }
    );
  } finally {
    try {
      fs.unlinkSync(tmp);
    } catch {
      /* sudah terhapus */
    }
  }
};

handler.command = ['doi', 'paper', 'arxiv', 'scidown'];
handler.help = ['doi <DOI/arXiv ID>', 'paper 10.1038/nature14539'];
handler.tags = ['downloader'];
handler.desc = 'Unduh PDF paper dari DOI atau arXiv ID';

export default handler;
