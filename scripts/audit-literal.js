// scripts/audit-literal.js — cari literal "berkalimat" yang TIDAK lewat global.t()
// Alat bantu review; bukan pengganti i18n guard. Jalankan: bun scripts/audit-literal.js
import fs from 'fs';
import path from 'path';

const ROOT = process.cwd();
const files = [
  ...['plugins', 'lib'].flatMap((d) => walk(path.join(ROOT, d))),
  path.join(ROOT, 'index.js')
].filter(fs.existsSync);

function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (e.name !== 'node_modules') walk(p, out);
    } else if (e.name.endsWith('.js')) out.push(p);
  }
  return out;
}

function stripComments(src) {
  let out = '',
    i = 0,
    inS = null;
  while (i < src.length) {
    const c = src[i],
      n = src[i + 1];
    if (inS) {
      out += c;
      if (c === '\\') {
        out += n ?? '';
        i += 2;
        continue;
      }
      if (c === inS) inS = null;
      i++;
      continue;
    }
    if (c === '/' && n === '/') {
      while (i < src.length && src[i] !== '\n') {
        out += ' ';
        i++;
      }
      continue;
    }
    if (c === '/' && n === '*') {
      i += 2;
      while (i < src.length && !(src[i] === '*' && src[i + 1] === '/')) {
        out += src[i] === '\n' ? '\n' : ' ';
        i++;
      }
      i += 2;
      continue;
    }
    if (c === '"' || c === "'" || c === '`') {
      inS = c;
      out += c;
      i++;
      continue;
    }
    out += c;
    i++;
  }
  return out;
}

const MIME = /[\w.+-]+\/[\w.+-]+/;
const HAS_SPACE_WORDS = /[A-Za-z]{3,}[^A-Za-z\n]+[A-Za-z]{3,}/;

let total = 0;
const hits = [];

for (const f of files) {
  const raw = fs.readFileSync(f, 'utf8');
  const src = stripComments(raw);
  const lineOf = (idx) => src.slice(0, idx).split('\n').length;

  // rentang argumen pertama global.t(...) → tandai untuk dilewati
  const tKeyRanges = [];
  for (const g of src.matchAll(/global\.t\(\s*(['"`])[\w.]+\1/g)) {
    tKeyRanges.push([g.index, g.index + g[0].length]);
  }
  const inTKey = (idx) => tKeyRanges.some(([a, b]) => idx >= a && idx < b);

  const re = /(['"`])((?:\\.|(?!\1)[\s\S])*)\1/g;
  let m;
  while ((m = re.exec(src))) {
    const body = m[2],
      idx = m.index;
    if (inTKey(idx)) continue;
    if (!body.trim()) continue;
    if (/^[\w.]+$/.test(body)) continue; // key / identifier tunggal
    if (MIME.test(body) && !HAS_SPACE_WORDS.test(body)) continue;
    const before = src.slice(Math.max(0, idx - 80), idx);
    if (/console\.(log|error|warn|info|debug)\s*\([^)]*$/.test(before)) continue;
    if (/\b(logger|log)\.(debug|info|warn|error)\s*\([^)]*$/.test(before)) continue;
    if (/\bfrom\s*$/.test(before) || /\bimport\s*\([^)]*$/.test(before)) continue; // path import
    if (
      /\bhandler\.(desc|help|command|tags)\s*=\s*(\[|$)/.test(src.slice(Math.max(0, idx - 40), idx))
    )
      continue; // metadata menu
    if (!HAS_SPACE_WORDS.test(body)) continue;
    if (/^(https?:|wa\.me|\/|\.\/|\.\.\/|BEGIN:|END:|TEL;|ORG:|FN:|VERSION:)/.test(body.trim()))
      continue;
    if (/^[A-Z_ ]+$/.test(body.trim())) continue;
    // template yang isinya hanya interpolasi + spasi/format
    if (/^[\s${}.:\w"'`\\n+*_~•\-|\\/]+$/.test(body) && !/[A-Za-z]{4,} [A-Za-z]{4,}/.test(body))
      continue;

    total++;
    hits.push(`${path.relative(ROOT, f)}:${lineOf(idx)}  ${JSON.stringify(body.slice(0, 110))}`);
  }
}

console.log(`[audit] ${files.length} file, ${total} kandidat literal berkalimat`);
for (const h of hits) console.log(h);
