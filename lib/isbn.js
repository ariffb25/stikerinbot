// lib/isbn.js — helper murni untuk plugin .isbn (tanpa I/O).

function validIsbn10(s) {
  let sum = 0;
  for (let i = 0; i < 9; i++) sum += Number(s[i]) * (10 - i);
  const check = s[9] === 'X' ? 10 : Number(s[9]);
  return (sum + check) % 11 === 0;
}

function validIsbn13(s) {
  let sum = 0;
  for (let i = 0; i < 12; i++) sum += Number(s[i]) * (i % 2 ? 3 : 1);
  return (sum + Number(s[12])) % 10 === 0;
}

/** ISBN valid → digit tanpa tanda baca (X tetap kapital), selain itu null. */
export function normalizeIsbn(input) {
  if (!input) return null;
  const s = String(input)
    .replace(/^isbn[:\s-]*/i, '')
    .replace(/[^0-9xX]/g, '')
    .toUpperCase();
  if (s.length === 10 && validIsbn10(s)) return s;
  if (s.length === 13 && validIsbn13(s)) return s;
  return null;
}

/** Open Library kadang balas edition lain untuk ISBN tak ditemukan — cek eksak. */
export function matchesIsbn(edition, isbn) {
  if (!edition || !isbn) return false;
  const field = isbn.length === 13 ? 'isbn_13' : 'isbn_10';
  return (edition[field] || []).includes(isbn);
}

export function yearFromDate(s) {
  const m = String(s || '').match(/\b(1[5-9]\d{2}|20\d{2})\b/);
  return m ? m[1] : '';
}

export function pickEdition(d) {
  if (!d) return null;
  return {
    key: d.key || '',
    title: d.title || '',
    publisher: (d.publishers || [])[0] || '',
    year: yearFromDate(d.publish_date),
    coverId: (d.covers || []).find((id) => Number(id) > 0) || null,
    authorKeys: (d.authors || [])
      .map((a) => a.key)
      .filter(Boolean)
      .slice(0, 3),
    workKey: (d.works || [])[0]?.key || ''
  };
}

export function coverUrl(base, id, size = 'L') {
  return `${String(base).replace(/\/+$/, '')}/b/id/${id}-${size}.jpg`;
}

/** ID file dari halaman hasil pencarian Libgen, urut kemunculan, tanpa duplikat. */
export function libgenFileIds(html) {
  const ids = [];
  for (const m of String(html || '').matchAll(/\/file\.php\?id=(\d+)/g)) {
    if (!ids.includes(m[1])) ids.push(m[1]);
  }
  return ids;
}

/** Tiket GET dari halaman ads Libgen (`get.php?md5=..&key=..`); wajib untuk unduh. */
export function libgenTicket(html) {
  const m = String(html || '').match(/get\.php\?md5=([a-f0-9]{32})&(?:amp;)?key=([A-Z0-9]+)/i);
  return m ? { md5: m[1].toLowerCase(), key: m[2] } : null;
}

/** Pilih file: PDF dulu, lalu EPUB. */
export function pickLibgenFile(files) {
  const list = (Array.isArray(files) ? files : []).filter((f) => f && f.md5);
  const ext = (f, e) => String(f.extension || '').toLowerCase() === e;
  return list.find((f) => ext(f, 'pdf')) || list.find((f) => ext(f, 'epub')) || null;
}

/**
 * Cek magic bytes file hasil unduhan. `head` boleh >= 4 byte (kita baca 5).
 * PDF: `%PDF-`, EPUB (ZIP): `PK\x03\x04`.
 */
export function isValidFileHead(ext, head) {
  const magic = Buffer.from(head || '').toString('latin1');
  if (String(ext).toLowerCase() === 'pdf') return magic.startsWith('%PDF-');
  return magic.startsWith('PK\u0003\u0004');
}
