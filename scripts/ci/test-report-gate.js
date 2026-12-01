#!/usr/bin/env bun
/**
 * scripts/ci/test-report-gate.js — gate dari junit.xml.
 * Bahasa: JavaScript (ESM, Bun). Target: repo ini.
 *
 * Exit code `bun test` sudah menandai kegagalan, tapi TIDAK menandai test yang
 * di-skip. Padahal skip adalah cara paling halus untuk membuat CI hijau tanpa
 * benar-benar menguji: satu `skipIf` yang salah dan fitur mati diam-diam.
 *
 * Gate ini menolak:
 *   - test yang gagal (failures/errors > 0)
 *   - test yang di-skip (skipped > 0) — perbaiki penyebabnya atau hapus test-nya,
 *     jangan dibiarkan menggantung.
 *   - laporan kosong (0 test) — biasanya tanda preload/konfigurasi rusak.
 *
 * Pakai:
 *   bun test --reporter=junit --reporter-outfile=coverage/junit.xml
 *   bun scripts/ci/test-report-gate.js [coverage/junit.xml]
 */

import fs from 'node:fs';

const FILE = process.argv[2] || 'coverage/junit.xml';

if (!fs.existsSync(FILE)) {
  console.error(`[test-report] junit tidak ditemukan: ${FILE}`);
  process.exit(1);
}

const xml = fs.readFileSync(FILE, 'utf8');

// Ambil atribut dari elemen <testsuites ...> di root.
const root = xml.match(/<testsuites\b([^>]*)>/);
if (!root) {
  console.error('[test-report] tidak ada elemen <testsuites> — laporan tidak valid');
  process.exit(1);
}

const attr = (name, fallback = 0) => {
  const m = root[1].match(new RegExp(`\\b${name}="(\\d+)"`));
  return m ? Number(m[1]) : fallback;
};

const tests = attr('tests');
const failures = attr('failures');
const errors = attr('errors');
const skipped = attr('skipped');
const assertions = attr('assertions');

console.log(
  `[test-report] tests=${tests} failures=${failures} errors=${errors} skipped=${skipped} assertions=${assertions}`
);

const problems = [];
if (tests === 0) problems.push('0 test dijalankan — preload/bunfig kemungkinan rusak');
if (failures > 0) problems.push(`${failures} test gagal`);
if (errors > 0) problems.push(`${errors} test error`);
if (skipped > 0) {
  // Sebutkan nama test yang di-skip supaya jelas apa yang perlu dibereskan.
  const names = [...xml.matchAll(/<testcase\b([^>]*)>\s*<skipped\b/g)]
    .map((m) => m[1].match(/\bname="([^"]*)"/)?.[1])
    .filter(Boolean);
  problems.push(`${skipped} test di-skip${names.length ? `: ${names.join(', ')}` : ''}`);
}

if (problems.length) {
  console.error(`[test-report] ✗ ${problems.join('; ')}`);
  process.exit(1);
}

console.log('[test-report] ✓ semua test berjalan dan lulus, tidak ada yang di-skip');
