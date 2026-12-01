#!/usr/bin/env bun
/**
 * scripts/ci/smoke.js — CI boot smoke test (tanpa koneksi WhatsApp).
 * Bahasa: JavaScript (ESM, Bun). Target: repo ini.
 *
 * Memeriksa 4 hal yang tidak dicakup unit test:
 *  1. Setiap modul di lib/ bisa di-import (tidak ada import rusak / circular fatal).
 *  2. Plugin loader memuat semua plugin dan tiap plugin punya command valid.
 *  3. Tidak ada dua plugin berbeda yang mengklaim command yang sama.
 *  4. Locale id/en paritas jumlah key.
 *
 * Exit 1 bila salah satu gagal. Jalankan: bun scripts/ci/smoke.js
 */

import fs from 'node:fs';
import path from 'node:path';

// Isolasi state: apa pun isi .env developer, smoke tidak boleh menyentuh db/
// atau session_auth/ produksi. Dipaksa, bukan "kalau tidak diset" — karena .env
// sudah mengisi nilainya sebelum baris ini jalan.
process.env.DB_DIR = path.join('tmp', 'ci-db');
process.env.SESSION_DIR = path.join('tmp', 'ci-session');
process.env.BOT_LANG = 'id';

const ROOT = process.cwd();
const errors = [];
const notes = [];

// ─── 1. Import graph lib/ ────────────────────────────────────────────────────
const libDir = path.join(ROOT, 'lib');
const libFiles = fs
  .readdirSync(libDir)
  .filter((f) => f.endsWith('.js'))
  .sort();

for (const file of libFiles) {
  const url = new URL(`../../lib/${file}`, import.meta.url).href;
  try {
    await import(url);
  } catch (e) {
    errors.push(`import lib/${file} gagal: ${e?.message || e}`);
  }
}
notes.push(`lib/: ${libFiles.length} modul di-import`);

// ─── 2. Plugin loader ────────────────────────────────────────────────────────
// Loader menelan error per-plugin (console.error "Gagal load") supaya bot tetap
// boot. Di CI itu justru harus fatal: tangkap log-nya dan jadikan kegagalan.
let plugins = [];
const loaderErrors = [];
const origConsoleError = console.error;
console.error = (...args) => {
  const line = args.map((a) => (a instanceof Error ? a.message : String(a))).join(' ');
  if (line.includes('Gagal load')) loaderErrors.push(line);
  origConsoleError(...args);
};

try {
  const mod = await import(new URL('../../lib/plugin_manager.js', import.meta.url).href);
  plugins = await mod.loadPlugins();
} catch (e) {
  errors.push(`plugin_manager.loadPlugins() gagal: ${e?.message || e}`);
} finally {
  console.error = origConsoleError;
}

for (const line of loaderErrors) errors.push(`loader: ${line}`);

if (!Array.isArray(plugins) || plugins.length === 0) {
  errors.push('plugin loader mengembalikan 0 plugin');
} else {
  notes.push(`plugins/: ${plugins.length} handler dimuat`);
}

// Setiap plugin wajib punya command non-kosong dan handler berupa function.
const commandOwner = new Map();
let customCount = 0;
for (const plugin of plugins) {
  const file = plugin.relPath || plugin.filePath || '<unknown>';

  if (typeof plugin !== 'function') {
    errors.push(`${file}: default export bukan function`);
    continue;
  }

  // Custom handler (watcher, eval hook) memang tidak punya command — bukan error.
  if (plugin.custom) {
    customCount++;
    continue;
  }

  if (!Array.isArray(plugin.command) || plugin.command.length === 0) {
    errors.push(`${file}: handler.command kosong atau bukan array`);
    continue;
  }

  for (const raw of plugin.command) {
    const cmd = String(raw || '')
      .trim()
      .toLowerCase();
    if (!cmd) {
      errors.push(`${file}: ada command string kosong`);
      continue;
    }
    if (/\s/.test(cmd)) {
      errors.push(`${file}: command "${cmd}" mengandung spasi`);
    }
    const owner = commandOwner.get(cmd);
    if (owner && owner !== file) {
      errors.push(`command "${cmd}" diklaim dua plugin: ${owner} vs ${file}`);
    } else {
      commandOwner.set(cmd, file);
    }
  }

  // Metadata guard: tags harus sama dengan nama folder (konvensi repo).
  if (plugin.tags && Array.isArray(plugin.tags) && plugin.tags.length > 0) {
    // relPath dari path.relative() memakai separator OS — di Windows `\`.
    // Split pada keduanya, kalau tidak seluruh path dianggap nama folder.
    const folder = file.split(/[\\/]/)[0];
    if (folder && !plugin.tags.includes(folder)) {
      errors.push(`${file}: handler.tags ${JSON.stringify(plugin.tags)} tidak memuat "${folder}"`);
    }
  }
}
notes.push(`commands: ${commandOwner.size} command unik, ${customCount} custom handler`);

// ─── 3. Locale parity ────────────────────────────────────────────────────────
const localeCount = {};
for (const lang of ['id', 'en']) {
  try {
    const mod = await import(new URL(`../../locales/${lang}.js`, import.meta.url).href);
    const dict = mod.default || mod;
    localeCount[lang] = Object.keys(dict).length;
  } catch (e) {
    errors.push(`locales/${lang}.js gagal dimuat: ${e?.message || e}`);
  }
}

if (localeCount.id && localeCount.en && localeCount.id !== localeCount.en) {
  errors.push(`paritas locale beda: id=${localeCount.id} en=${localeCount.en}`);
} else if (localeCount.id) {
  notes.push(`locales: ${localeCount.id} key di id & en`);
}

// ─── Report ──────────────────────────────────────────────────────────────────
for (const n of notes) console.log(`[smoke] ✓ ${n}`);

if (errors.length > 0) {
  console.error(`\n[smoke] ✗ ${errors.length} masalah:`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}

console.log('[smoke] ✓ boot smoke lulus');
