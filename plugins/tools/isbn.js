// plugins/tools/isbn.js — info buku dari ISBN via Open Library; sekaligus kirim file dari Libgen bila ada.
import fs from 'fs';
import os from 'os';
import path from 'path';
import {
  normalizeIsbn,
  matchesIsbn,
  pickEdition,
  coverUrl,
  libgenFileIds,
  libgenTicket,
  pickLibgenFile,
  isValidFileHead
} from '../../lib/isbn.js';

const MAX_BYTES = 60 * 1024 * 1024;
const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36';

async function fetchText(url, headers = {}) {
  const res = await fetch(url, {
    headers: { 'User-Agent': UA, ...headers },
    redirect: 'follow',
    signal: AbortSignal.timeout(30000)
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.text();
}

async function getJson(url) {
  return JSON.parse(await fetchText(url));
}

async function loadMeta(isbn) {
  try {
    const edition = await getJson(global.API('openlibrary', `/isbn/${isbn}.json`, {}, null));
    if (!matchesIsbn(edition, isbn)) return null;
    const book = pickEdition(edition);
    const names = await Promise.all(
      book.authorKeys.map((k) =>
        getJson(global.API('openlibrary', `${k}.json`, {}, null)).catch(() => null)
      )
    );
    return {
      ...book,
      authors: names
        .map((a) => a?.name)
        .filter(Boolean)
        .join(', ')
    };
  } catch (err) {
    // Endpoint edition kadang 302/HTML dari Cloudflare; search.json tetap jalan.
    const data = await getJson(global.API('openlibrary', '/search.json', { isbn, limit: 1 }, null));
    // numFound > 1 = pencocokan fuzzy, jangan ditampilkan sebagai buku yang diminta.
    if (data?.numFound !== 1) throw err;
    const doc = data.docs?.[0];
    if (!doc) throw err;
    return {
      key: doc.key || `/isbn/${isbn}`,
      title: doc.title || '',
      authors: (doc.author_name || []).join(', '),
      year: doc.first_publish_year || '',
      publisher: (doc.publisher || [])[0] || '',
      coverId: doc.cover_i || null
    };
  }
}

async function fetchMeta(isbn) {
  let lastErr;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      return await loadMeta(isbn);
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr;
}

async function findFile(isbn, mirrors) {
  for (const host of mirrors) {
    try {
      const html = await fetchText(
        global.API(host, '/index.php', { req: isbn, curtab: 'f' }, null)
      );
      for (const id of libgenFileIds(html).slice(0, 5)) {
        const data = await getJson(
          global.API(host, '/json.php', { object: 'f', ids: id }, null)
        ).catch(() => null);
        const file = pickLibgenFile(Object.values(data || {}));
        if (file) return { file, host };
      }
    } catch {
      /* mirror berikutnya */
    }
  }
  return null;
}

async function downloadFile(url, dest, referer) {
  // Bun fetch stall di CDN libgen (body tidak pernah selesai); curl terbukti stabil.
  const proc = Bun.spawn(
    [
      'curl',
      '-fsSL',
      '--http1.1',
      '--connect-timeout',
      '15',
      '--max-time',
      '170',
      '--retry',
      '2',
      '--retry-delay',
      '2',
      '--max-filesize',
      String(MAX_BYTES),
      '-A',
      UA,
      '-e',
      referer,
      '-o',
      dest,
      url
    ],
    { stdout: 'ignore', stderr: 'ignore' }
  );
  return (await proc.exited) === 0;
}

/** Unduh + kirim file buku. Return 'sent' | 'none' | 'failed' | { tooLarge }. */
async function sendFile({ client, from, isbn, meta, m, tu }) {
  const mirrors = global.LIBGEN_MIRRORS || [global.APIs.libgen];
  const found = await findFile(isbn, mirrors);
  if (!found) return 'none';

  const { file } = found;
  const ext = String(file.extension || '').toLowerCase();
  const tmp = path.join(
    os.tmpdir(),
    `isbn-${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`
  );
  const ordered = [found.host, ...mirrors.filter((h) => h !== found.host)];
  const maxMb = Math.floor(MAX_BYTES / 1024 / 1024);
  let result = null;

  try {
    for (const host of ordered) {
      try {
        const adsUrl = global.API(host, '/ads.php', { md5: file.md5 }, null);
        const ticket = libgenTicket(await fetchText(adsUrl));
        if (!ticket) continue;

        const url = global.API(host, '/get.php', { md5: ticket.md5, key: ticket.key }, null);
        if (!(await downloadFile(url, tmp, adsUrl))) continue;

        const size = fs.statSync(tmp).size;
        if (size > MAX_BYTES) return { tooLarge: maxMb };

        const head = Buffer.alloc(5);
        const fd = fs.openSync(tmp, 'r');
        try {
          fs.readSync(fd, head, 0, 5, 0);
        } finally {
          fs.closeSync(fd);
        }
        const magic = head.toString('latin1');
        if (!isValidFileHead(ext, magic)) continue;

        result = { size };
        break;
      } catch {
        /* mirror berikutnya */
      }
    }

    if (!result) return 'failed';

    const caption = tu('isbn.dl_caption', {
      title: meta?.title || file.locator || isbn,
      authors: meta?.authors || '-',
      year: meta?.year || '-',
      publisher: meta?.publisher || '-',
      ext: ext.toUpperCase(),
      size: (result.size / 1024 / 1024).toFixed(1),
      isbn
    });
    const fileName = `${(meta?.title || file.locator || isbn).replace(/[\\/:*?"<>|]/g, '_').slice(0, 80)}.${ext}`;

    await client.sendMessage(
      from,
      {
        document: tmp,
        mimetype: ext === 'pdf' ? 'application/pdf' : 'application/epub+zip',
        fileName,
        caption
      },
      { quoted: { key: m.key } }
    );
    return 'sent';
  } finally {
    try {
      fs.unlinkSync(tmp);
    } catch {
      /* sudah terhapus */
    }
  }
}

async function sendMeta({ client, from, isbn, book, m, reply, tu }) {
  const caption = tu('isbn.caption', {
    title: book.title || '-',
    authors: book.authors || '-',
    year: book.year || '-',
    publisher: book.publisher || '-',
    isbn,
    link: global.API('openlibrary', book.key || `/isbn/${isbn}`, {}, null)
  });

  if (book.coverId) {
    return client.sendMessage(
      from,
      {
        image: { url: coverUrl(global.APIs.openlibraryCovers, book.coverId) },
        caption
      },
      { quoted: { key: m.key } }
    );
  }
  return reply(caption);
}

const handler = async (m, { client, from, text, usedPrefix, command, reply, tu }) => {
  let input = (text || '').trim();
  if (!input && m.quoted) input = (m.quoted.text || m.quoted.caption || '').trim();

  const explicitDl = /^(?:dl|download|unduh)\b/i.test(input);
  if (explicitDl) input = input.replace(/^(?:dl|download|unduh)\b\s*/i, '').trim();

  const isbn = normalizeIsbn(input);
  if (!isbn) return reply(tu('isbn.invalid', { prefix: usedPrefix || '.', cmd: command }));

  if (explicitDl) {
    const meta = await fetchMeta(isbn).catch(() => null);
    const status = await sendFile({ client, from, isbn, meta, m, tu });
    if (status === 'sent') return;
    if (status?.tooLarge) return reply(tu('isbn.dl_too_large', { max: status.tooLarge }));
    return reply(status === 'none' ? tu('isbn.dl_not_found', { isbn }) : tu('isbn.dl_failed'));
  }

  let book;
  try {
    book = await fetchMeta(isbn);
  } catch {
    return reply(tu('isbn.fetch_failed'));
  }
  if (!book) return reply(tu('isbn.not_found', { isbn }));

  // File dulu; kalau tidak ada/gagal, kirim metadata + cover.
  const status = await sendFile({ client, from, isbn, meta: book, m, tu });
  if (status === 'sent') return;
  if (status?.tooLarge) return reply(tu('isbn.dl_too_large', { max: status.tooLarge }));
  return sendMeta({ client, from, isbn, book, m, reply, tu });
};

handler.command = ['isbn', 'book', 'buku'];
handler.help = ['isbn <ISBN>', 'isbn dl <ISBN>'];
handler.tags = ['tools'];
handler.desc = 'Info buku dari ISBN; kirim PDF/EPUB via Libgen bila tersedia';

export default handler;
