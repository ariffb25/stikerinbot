#!/usr/bin/env bun
/**
 * scripts/watchdog.js — supervisor bot saat tidak ada pm2/systemd.
 * Bahasa: JavaScript (ESM, Bun). Target: repo ini.
 *
 * Dipanggil oleh `.update` / `.restart` lewat lib/self_restart.js:
 *   bun scripts/watchdog.js <parentPid> <cwd> <entry> <rollbackSha> <maxAttempts> <stableMs> <logFile>
 *
 * Tugasnya:
 *  1. Tunggu proses bot lama benar-benar mati (supaya tidak ada dua bot).
 *  2. Jalankan bot, ukur berapa lama dia bertahan.
 *  3. Crash cepat berulang → rollback git ke SHA sebelum update, lalu coba lagi.
 *  4. Berhenti sendiri setelah batas, supaya tidak jadi loop tanpa akhir.
 *
 * Logika keputusannya ada di lib/self_watchdog.js dan diuji unit; file ini hanya
 * sisi I/O (spawn, git, tulis log).
 */

import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { decideAfterExit, parseWatchdogArgs } from '../lib/self_watchdog.js';
import { clearPendingUpdate } from '../lib/self_update.js';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const args = parseWatchdogArgs();
const logFile = args.logFile && args.logFile !== '-' ? args.logFile : null;

let out = null;
function openLog() {
  if (out || !logFile) return;
  try {
    fs.mkdirSync(path.dirname(logFile), { recursive: true });
    out = fs.openSync(logFile, 'a');
  } catch {
    out = null;
  }
}

function log(msg) {
  const line = `[watchdog ${new Date().toISOString()}] ${msg}\n`;
  try {
    if (out) fs.writeSync(out, line);
    else process.stderr.write(line);
  } catch {}
}

/** Tunggu PID induk hilang; kalau sudah hilang, langsung lanjut. */
async function waitForParentGone(pid, timeoutMs = 30_000) {
  if (!pid) return;
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      process.kill(pid, 0);
    } catch {
      return; // sudah tidak ada
    }
    await sleep(100);
  }
  log(`parent ${pid} masih hidup setelah ${timeoutMs}ms — lanjut saja`);
}

/** Jalankan bot sekali, kembalikan kode keluar dan durasinya. */
function runBot() {
  return new Promise((resolve) => {
    const started = Date.now();
    let child;
    try {
      child = spawn(process.execPath, [args.entry], {
        cwd: args.cwd,
        env: process.env,
        stdio: ['ignore', out ?? 'ignore', out ?? 'ignore']
      });
    } catch (e) {
      log(`gagal spawn bot: ${e?.message || e}`);
      return resolve({ code: 1, ranMs: 0 });
    }
    child.on('error', (e) => {
      log(`error proses bot: ${e?.message || e}`);
      resolve({ code: 1, ranMs: Date.now() - started });
    });
    child.on('exit', (code, signal) => {
      // signal (mis. SIGKILL) tidak punya exit code → anggap gagal, bukan sukses.
      resolve({ code: code === null ? 1 : code, ranMs: Date.now() - started, signal });
    });
  });
}

function run(cmd, cmdArgs) {
  const r = Bun.spawnSync([cmd, ...cmdArgs], {
    cwd: args.cwd,
    stdout: 'pipe',
    stderr: 'pipe',
    env: { ...process.env, GIT_TERMINAL_PROMPT: '0' }
  });
  // Uint8Array kosong tetap truthy — cek panjangnya, bukan keberadaannya.
  const err = r.stderr && r.stderr.length ? r.stderr : r.stdout;
  const text = new TextDecoder().decode(err || new Uint8Array());
  return { ok: r.exitCode === 0, text: text.trim().slice(0, 600) };
}

/** Kembalikan kode + dependency ke SHA sebelum update, lalu buktikan bisa di-build. */
function rollbackTo(sha) {
  log(`rollback ke ${sha}`);
  const reset = run('git', ['reset', '--hard', sha]);
  if (!reset.ok) {
    log(`git reset gagal: ${reset.text}`);
    return false;
  }

  // Dependency harus ikut kembali, kalau tidak kode lama bisa jalan dengan
  // node_modules dari lockfile baru.
  const install = run(process.execPath, ['install', '--frozen-lockfile']);
  if (!install.ok) log(`bun install gagal (lanjut verifikasi): ${install.text}`);

  // outdir nyata: /dev/null bukan direktori dan ditolak bun build.
  const outdir = fs.mkdtempSync(path.join(os.tmpdir(), 'watchdog-verify-'));
  let verify;
  try {
    verify = run(process.execPath, ['build', '--target=bun', `--outdir=${outdir}`, args.entry]);
  } finally {
    fs.rmSync(outdir, { recursive: true, force: true });
  }
  if (!verify.ok) {
    log(`verifikasi setelah rollback gagal: ${verify.text}`);
    return false;
  }

  clearPendingUpdate();
  log('rollback selesai dan terverifikasi');
  return true;
}

async function main() {
  openLog();
  log(
    `start parent=${args.parentPid} cwd=${args.cwd} entry=${args.entry} ` +
      `rollback=${args.rollbackTo || '-'} max=${args.maxAttempts}`
  );

  await waitForParentGone(args.parentPid);

  let attempts = 0;
  let rollbackSha = args.rollbackTo;

  for (;;) {
    const { code, ranMs } = await runBot();
    const d = decideAfterExit({
      code,
      ranMs,
      attempts,
      maxAttempts: args.maxAttempts,
      stableMs: args.stableMs,
      canRollback: Boolean(rollbackSha)
    });

    log(`bot keluar code=${code} ranMs=${ranMs} → ${d.action} (attempts=${d.attempts})`);
    attempts = d.attempts;

    if (d.action === 'stop') {
      log('bot berhenti normal — watchdog ikut berhenti');
      break;
    }
    if (d.action === 'give-up') {
      log(`menyerah setelah ${attempts} percobaan — cek log di atas`);
      break;
    }
    if (d.action === 'rollback-and-restart') {
      if (!rollbackTo(rollbackSha)) {
        log('rollback gagal — berhenti supaya tidak loop');
        break;
      }
      // Satu kali saja: kalau setelah rollback masih crash, itu bukan soal update.
      rollbackSha = null;
    }

    await sleep(1000);
  }

  if (out) {
    try {
      fs.closeSync(out);
    } catch {}
  }
}

await main();
