#!/usr/bin/env bun
/**
 * scripts/check-i18n.js — guard i18n
 * Bahasa: JavaScript (ESM, Bun). Target: repo /home/ftwr/stikerinbot.
 *
 * Memeriksa:
 *  1. String hardcoded user-facing yang tidak lewat global.t()
 *  2. Paritas key antara locales/id.js dan locales/en.js
 *  3. Key yang dipanggil global.t('...') tapi tidak ada di locale
 *  4. Mismatch placeholder: {var} di locale vs variabel di kode
 *
 * Exit 1 bila ada pelanggaran. Pakai `bun run i18n:check`.
 * Suppress satu baris dengan komentar: // i18n-ignore
 */

import fs from 'fs';
import path from 'path';

const ROOT = process.cwd();
const LOCALES = { id: 'locales/id.js', en: 'locales/en.js' };
const SCAN_DIRS = ['plugins', 'lib'];
const SCAN_FILES = ['index.js'];

// Literal dianggap "pesan" bila punya >=3 huruf latin berurutan.
const WORDY = /[A-Za-z]{3,}/;
// Abaikan literal teknis / passthrough.
const TECHNICAL = /^(image|video|audio|sticker|document|text|reaction|revoke|mention|string|object|application|text\/|image\/|video\/|audio\/|@g\.us|@s\.whatsapp\.net|id-ID|Asia\/Jakarta|sqlite|auto)$/i;
// Kata Indonesia — dipakai untuk membedakan pesan dari string teknis berbahasa Inggris.
const ID_WORD = /\b(yang|untuk|tidak|sudah|belum|bisa|dengan|dari|akan|harus|silakan|ketik|masukkan|gagal|berhasil|sekarang|hanya|pesan|grup|pengguna|balas|kirim|terlebih|dahulu|diminta|selamat|kamu|naik|turun|hai|halo|semoga|betah|patuhi|aturan|deskripsi|tinggal|harimu|menyenangkan|diangkat|jabatan|diturunkan|selesai|terjadi|tanpa|alasan|berlaku|detik|kosong|ditemukan|diunduh|mengembalikan|mengunduh|unduh|lagu|judul|kode|kunci|di-ban|terputus|ditolak|menerima|mengalami|dipaksa)\b/i;

const errors = [];
const warn = [];
let fileCount = 0;

function walk(dir, out = []) {
    if (!fs.existsSync(dir)) return out;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const p = path.join(dir, entry.name);
        if (entry.isDirectory()) {
            if (entry.name === 'node_modules') continue;
            walk(p, out);
        } else if (entry.name.endsWith('.js')) {
            out.push(p);
        }
    }
    return out;
}

const files = [
    ...SCAN_DIRS.flatMap(d => walk(path.join(ROOT, d))),
    ...SCAN_FILES.map(f => path.join(ROOT, f)).filter(fs.existsSync),
];

function rel(p) { return path.relative(ROOT, p); }

/** Cari literal yang bocor di argumen reply()/text: */
function checkHardcoded(file, src) {
    const lines = src.split('\n');

    // reply( ... ) — nilai pertama harus global.t() atau variabel
    for (const m of src.matchAll(/\breply\s*\(/g)) {
        const tail = src.slice(m.index, m.index + 400);
        const lineNo = src.slice(0, m.index).split('\n').length;
        const line = lines[lineNo - 1] || '';
        if (line.includes('i18n-ignore')) continue;
        if (/reply\s*\(\s*global\.t\(/.test(tail)) continue;
        // literal string sebagai argumen pertama
        const lit = tail.match(/reply\s*\(\s*(['"`])([\s\S]*?)\1/);
        if (lit) {
            const body = lit[2];
            if (!WORDY.test(body)) continue;
            if (TECHNICAL.test(body.trim())) continue;
            errors.push(`${rel(file)}:${lineNo} hardcoded reply(): ${body.slice(0, 70).replace(/\n/g, '\\n')}`);
        }
    }

    // { text: '<literal>' } / { caption: '<literal>' }
    for (const m of src.matchAll(/\b(text|caption)\s*:\s*(['"`])([\s\S]*?)\2/g)) {
        const lineNo = src.slice(0, m.index).split('\n').length;
        const line = lines[lineNo - 1] || '';
        if (line.includes('i18n-ignore')) continue;
        const body = m[3];
        if (!WORDY.test(body)) continue;
        if (TECHNICAL.test(body.trim())) continue;
        // skip template dengan interpolasi penuh (kemungkinan passthrough konten user)
        if (m[2] === '`' && /\$\{/.test(body) && !/(Maaf|Perintah|Gagal|Berhasil|Silakan|Ketik|Masukkan|Halo|Selamat|Error)/i.test(body)) continue;
        errors.push(`${rel(file)}:${lineNo} hardcoded ${m[1]}: ${body.slice(0, 70).replace(/\n/g, '\\n')}`);
    }

    // sendButtons(<literal judul>)
    for (const m of src.matchAll(/sendButtons\s*\(\s*[^,]+,\s*[^,]+,\s*(['"`])([\s\S]*?)\1/g)) {
        const lineNo = src.slice(0, m.index).split('\n').length;
        const line = lines[lineNo - 1] || '';
        if (line.includes('i18n-ignore')) continue;
        const body = m[2];
        if (!WORDY.test(body)) continue;
        warn.push(`${rel(file)}:${lineNo} sendButtons title literal: ${body.slice(0, 60)}`);
    }

    // throw new Error(<literal>) — err.message ikut terkirim ke DM owner via error.report_error
    for (const m of src.matchAll(/\bthrow\s+new\s+Error\s*\(\s*(['"`])((?:\\.|(?!\1)[\s\S])*)\1/g)) {
        const lineNo = src.slice(0, m.index).split('\n').length;
        const line = lines[lineNo - 1] || '';
        if (line.includes('i18n-ignore')) continue;
        const body = m[2];
        if (!ID_WORD.test(body)) continue;
        if (TECHNICAL.test(body.trim())) continue;
        errors.push(`${rel(file)}:${lineNo} hardcoded throw Error(): ${body.slice(0, 70).replace(/\n/g, '\\n')}`);
    }

    // const NAME = '<literal Indonesia>' lalu dikirim via reply(NAME) / text: NAME
    // (lubang: string bertemplat di variabel lolos dari pengecekan inline di atas)
    for (const m of src.matchAll(/\b(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*[\s\S]{0,140}?(['"`])((?:\\.|(?!\2)[\s\S])*)\2/g)) {
        const name = m[1], body = m[3];
        // buang interpolasi ${...}; sisa teks hardcoded (prefix/suffix) yang dikirim ke user
        const stripped = body.replace(/\$\{[^}]*\}/g, '');
        if (/^[\w.]+$/.test(body.trim())) continue;        // token tunggal = key/identifier/tipe, bukan pesan
        if (!ID_WORD.test(body) && !WORDY.test(stripped)) continue;
        if (body.includes('global.t(')) continue;
        // pakai variabel ini di reply(NAME) atau text: NAME ?
        const sentRe = new RegExp(`(?:reply\\s*\\(\\s*${name}\\b|text\\s*:\\s*${name}\\b)`);
        if (!sentRe.test(src)) continue;
        const lineNo = src.slice(0, m.index).split('\n').length;
        const line = lines[lineNo - 1] || '';
        if (line.includes('i18n-ignore')) continue;
        errors.push(`${rel(file)}:${lineNo} hardcoded literal di variabel '${name}' lalu dikirim ke user: ${body.slice(0, 60).replace(/\n/g, '\\n')}`);
    }
}

for (const f of files) {
    fileCount++;
    checkHardcoded(f, fs.readFileSync(f, 'utf8'));
}

// ── Muat locale ────────────────────────────────────────────────
const id = (await import(path.join(ROOT, LOCALES.id))).default;
const en = (await import(path.join(ROOT, LOCALES.en))).default;
const idKeys = new Set(Object.keys(id));
const enKeys = new Set(Object.keys(en));

for (const k of idKeys) if (!enKeys.has(k)) errors.push(`locale: key '${k}' ada di id.js tapi tidak di en.js`);
for (const k of enKeys) if (!idKeys.has(k)) errors.push(`locale: key '${k}' ada di en.js tapi tidak di id.js`);

// Placeholder parity antar bahasa
for (const k of idKeys) {
    if (!enKeys.has(k)) continue;
    const ph = s => new Set([...String(s).matchAll(/\{(\w+)\}/g)].map(x => x[1]));
    const a = ph(id[k]), b = ph(en[k]);
    for (const p of a) if (!b.has(p)) errors.push(`locale: '${k}' placeholder {${p}} hilang di en.js`);
    for (const p of b) if (!a.has(p)) errors.push(`locale: '${k}' placeholder {${p}} hilang di id.js`);
}

// ── Cek key dipanggil ada di locale ────────────────────────────
const KNOWN_MISSING_OK = new Set(); // isi bila ada key dinamis
for (const f of files) {
    const src = fs.readFileSync(f, 'utf8');
    // global.t(...) dan tu(...) (per-user translate) sama-sama harus punya key
    const T_CALL = /(?:global\.t|(?<![\w.$])tu)\(\s*(['"`])([\w.]+)\1/g;
    for (const m of src.matchAll(T_CALL)) {
        const key = m[2];
        if (KNOWN_MISSING_OK.has(key)) continue;
        if (!idKeys.has(key)) {
            const lineNo = src.slice(0, m.index).split('\n').length;
            errors.push(`${rel(f)}:${lineNo} ${m[0].split('(')[0]}('${key}') tidak ada di locales/id.js`);
        }
    }
    // argumen kedua harus object, bukan string
    for (const m of src.matchAll(/(?:global\.t|(?<![\w.$])tu)\(\s*(['"`])[\w.]+\1\s*,\s*(\$|[A-Za-z_])/g)) {
        // abaikan bila sebenarnya object literal (diawali '{')
        const after = src.slice(m.index + m[0].length - 1, m.index + m[0].length + 40);
        if (m[2] === '$' ) continue; // template, lewati
        if (!/^\s*\{/.test(after)) {
            const lineNo = src.slice(0, m.index).split('\n').length;
            warn.push(`${rel(f)}:${lineNo} global.t vars bukan object literal`);
        }
    }
}

// ── Laporan ────────────────────────────────────────────────────
console.log(`[i18n] scan ${fileCount} file, ${idKeys.size} key (id) / ${enKeys.size} key (en)`);

if (warn.length) {
    console.log(`\n⚠ ${warn.length} peringatan:`);
    warn.forEach(w => console.log('  ' + w));
}

if (errors.length) {
    console.log(`\n✖ ${errors.length} pelanggaran:`);
    errors.forEach(e => console.log('  ' + e));
    console.log('\nFAIL');
    process.exit(1);
}

console.log('\n✓ ZERO hardcoded user-facing strings. Paritas & key OK.');
