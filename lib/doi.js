// lib/doi.js — helper murni untuk plugin downloader DOI/arXiv (tanpa I/O).

const ARXIV_URL = /arxiv\.org\/(?:abs|pdf)\/([^?#\s]+)/i;
const ARXIV_NEW = /^\d{4}\.\d{4,5}(?:v\d+)?$/;
const ARXIV_OLD = /^[a-z-]+(?:\.[A-Za-z]{2})?\/\d{7}(?:v\d+)?$/;
const DOI_RE = /^10\.\d{4,9}\/\S+$/;

/**
 * Normalisasi input user jadi { type, value } atau null.
 * Trust boundary: validasi sebelum ada request jaringan.
 */
export function parseDoi(input) {
  if (!input) return null;
  let s = String(input).trim();
  if (!s) return null;

  const url = s.match(ARXIV_URL);
  if (url) return { type: 'arxiv', value: url[1].replace(/\.pdf$/i, '') };

  s = s
    .replace(/^https?:\/\//i, '')
    .replace(/^(?:dx\.)?doi\.org\//i, '')
    .replace(/^doi:\s*/i, '')
    .replace(/^arxiv:\s*/i, '')
    .replace(/[?#].*$/, '')
    .replace(/\.pdf$/i, '')
    .trim();

  if (ARXIV_NEW.test(s) || ARXIV_OLD.test(s)) return { type: 'arxiv', value: s };

  s = s.replace(/[.,;]+$/, '');
  if (DOI_RE.test(s)) return { type: 'doi', value: s };
  return null;
}

export function buildOpenAlexUrl(doi) {
  return `https://api.openalex.org/works/https://doi.org/${encodeURI(doi)}`;
}

export function buildSciHubUrl(doi, mirror) {
  const host = String(mirror)
    .replace(/^https?:\/\//i, '')
    .replace(/\/+$/, '');
  return `https://${host}/${doi}`;
}

/** Ambil URL PDF dari halaman sci-hub: object/iframe/embed/link, utamakan /download/. */
export function extractSciHubPdfUrl(html, baseUrl) {
  if (!html) return null;
  const RE =
    /<(?:iframe|embed)\b[^>]*\bsrc\s*=\s*["']([^"']+)["']|<object\b[^>]*\bdata\s*=\s*["']([^"']+)["']|<a\b[^>]*\bhref\s*=\s*["']([^"']+\.pdf[^"']*)["']/gi;
  const out = [];
  for (const m of String(html).matchAll(RE)) {
    const src = m[1] || m[2] || m[3];
    if (!src || !/\.pdf(?:[?#]|$)/i.test(src)) continue;
    try {
      const u = new URL(src, baseUrl);
      if (u.protocol !== 'http:' && u.protocol !== 'https:') continue;
      u.hash = '';
      out.push(u.toString());
    } catch {
      /* src rusak, coba berikutnya */
    }
  }
  return out.find((u) => /\/download\//.test(u)) || out[0] || null;
}

/** /storage/ sering 403 di sci-hub; sediakan varian /download/ yang sama. */
export function downloadVariants(url) {
  const s = String(url);
  try {
    const u = new URL(s);
    if (/^\/storage\//i.test(u.pathname)) {
      const alt = new URL(s);
      alt.pathname = u.pathname.replace(/^\/storage\//i, '/download/');
      return [s, alt.toString()];
    }
  } catch {
    /* bukan URL absolut */
  }
  return [s];
}

/** Pilih PDF dari respons OpenAlex: pdf_url dulu, lalu landing arXiv. */
export function pickPdfFromOpenAlex(data) {
  if (!data || typeof data !== 'object') return null;
  const locs = [data.best_oa_location, data.primary_location, ...(data.locations || [])].filter(
    Boolean
  );
  const https = (u) => String(u).replace(/^http:\/\/arxiv\.org\//i, 'https://arxiv.org/');
  for (const l of locs) if (l.pdf_url) return https(l.pdf_url);
  for (const l of locs) {
    const m = String(l.landing_page_url || '').match(/arxiv\.org\/(?:abs|pdf)\/([^?#\s]+)/i);
    if (m) return `https://arxiv.org/pdf/${m[1].replace(/\.pdf$/i, '')}`;
  }
  return null;
}

/**
 * Coba tiap mirror sci-hub sampai dapat URL PDF. Gagal semua → throw.
 * fetchFn diinject supaya urutan mirror & captcha bisa ditest tanpa jaringan.
 */
export async function resolveSciHubPdf(
  doi,
  { fetchFn = fetch, mirrors = ['sci-hub.ru', 'sci-hub.box', 'sci-hub.st'], headers = {} } = {}
) {
  let lastErr;
  for (const mirror of mirrors) {
    const url = buildSciHubUrl(doi, mirror);
    try {
      const res = await fetchFn(url, { headers, redirect: 'follow' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const pageUrl = res.url || url;
      const pdf = extractSciHubPdfUrl(await res.text(), pageUrl);
      if (pdf) return { url: pdf, mirror };
      lastErr = new Error('no pdf link');
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr || new Error('no mirrors');
}

export function isPdf(buf) {
  if (!buf || buf.length < 5) return false;
  return Buffer.from(buf).subarray(0, 5).toString('latin1') === '%PDF-';
}
