#!/usr/bin/env bun
/**
 * scripts/ci/coverage-gate.js — ratchet coverage dari lcov.info.
 * Bahasa: JavaScript (ESM, Bun). Target: repo ini.
 *
 * Bun tidak punya --coverage-threshold, jadi gate-nya di sini. Angka di bawah
 * adalah LANTAI, bukan target: kalau turun, CI merah. Naikkan saat coverage naik.
 *
 * Pakai:
 *   bun test --coverage --coverage-reporter=lcov --coverage-dir=coverage
 *   bun scripts/ci/coverage-gate.js [coverage/lcov.info]
 *
 * Override lantai lewat env: COVERAGE_MIN_TOTAL, COVERAGE_MIN_LIB.
 */

import fs from 'node:fs';
import path from 'node:path';

const FILE = process.argv[2] || path.join('coverage', 'lcov.info');
const MIN_TOTAL = Number(process.env.COVERAGE_MIN_TOTAL || 40);
const MIN_LIB = Number(process.env.COVERAGE_MIN_LIB || 38);

if (!fs.existsSync(FILE)) {
  console.error(`[coverage] lcov tidak ditemukan: ${FILE}`);
  process.exit(1);
}

const buckets = new Map(); // prefix -> { hit, found }
let cur = null;
let hit = 0;
let found = 0;

const flush = () => {
  if (!cur) return;
  const rel = cur.replace(/\\/g, '/');
  const prefix = rel.startsWith('lib/')
    ? 'lib/'
    : rel.startsWith('plugins/')
      ? 'plugins/'
      : 'other';
  const b = buckets.get(prefix) || { hit: 0, found: 0 };
  b.hit += hit;
  b.found += found;
  buckets.set(prefix, b);
};

for (const raw of fs.readFileSync(FILE, 'utf8').split('\n')) {
  const line = raw.trim();
  if (line.startsWith('SF:')) {
    flush();
    cur = line.slice(3);
    hit = 0;
    found = 0;
  } else if (line.startsWith('LH:')) {
    hit = Number(line.slice(3)) || 0;
  } else if (line.startsWith('LF:')) {
    found = Number(line.slice(3)) || 0;
  } else if (line === 'end_of_record') {
    flush();
    cur = null;
  }
}

const pct = (b) => (b.found ? (100 * b.hit) / b.found : 100);
let totalHit = 0;
let totalFound = 0;
for (const [, b] of buckets) {
  totalHit += b.hit;
  totalFound += b.found;
}

const rows = [...buckets.entries()]
  .sort((a, b) => b[1].found - a[1].found)
  .map(
    ([k, b]) =>
      `${k.padEnd(9)} ${String(b.hit).padStart(5)}/${String(b.found).padEnd(5)} ${pct(b).toFixed(1).padStart(5)}%`
  );
for (const r of rows) console.log(`[coverage] ${r}`);

const total = totalFound ? (100 * totalHit) / totalFound : 100;
console.log(
  `[coverage] ${'TOTAL'.padEnd(9)} ${String(totalHit).padStart(5)}/${String(totalFound).padEnd(5)} ${total.toFixed(1).padStart(5)}%`
);

const failures = [];
if (total < MIN_TOTAL) failures.push(`total ${total.toFixed(1)}% < ${MIN_TOTAL}%`);
const lib = buckets.get('lib/');
if (lib && pct(lib) < MIN_LIB) failures.push(`lib/ ${pct(lib).toFixed(1)}% < ${MIN_LIB}%`);

if (failures.length) {
  console.error(`[coverage] ✗ gate gagal: ${failures.join(', ')}`);
  process.exit(1);
}
console.log(`[coverage] ✓ gate lulus (total ≥ ${MIN_TOTAL}%, lib/ ≥ ${MIN_LIB}%)`);
