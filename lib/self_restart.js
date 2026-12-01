/**
 * lib/self_restart.js — restart proses yang aman untuk bot yang sedang jalan.
 * Bahasa: JavaScript (ESM, Bun). Target: repo ini (runtime Bun).
 *
 * Kenapa tidak sekadar `process.exit()`:
 *  - Di pm2/systemd, exit saja sudah cukup — supervisor menyalakan ulang.
 *  - Di `nohup`/terminal/screen, exit berarti bot mati permanen. Jadi kita pasang
 *    "relauncher" terpisah yang menunggu PID lama benar-benar hilang, baru
 *    `exec bun index.js`. Ini yang membuat `.restart` tidak pernah meninggalkan
 *    bot mati.
 *
 * Urutan yang benar: reply dulu → baru shutdown. Kalau dibalik, pesan konfirmasi
 * ikut hilang bersama prosesnya.
 *
 * Tidak ada efek samping saat di-import (smoke test meng-import semua lib/).
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

/** Supervisor yang akan menyalakan ulang sendiri setelah proses ini mati. */
export function detectSupervisor(env = process.env) {
  if (env.pm_id !== undefined || env.PM2_HOME) return 'pm2';
  if (env.INVOCATION_ID || env.JOURNAL_STREAM) return 'systemd';
  if (env.SUPERVISOR_ENABLED) return 'supervisord';
  return null;
}

/** Bun yang sedang dipakai (process.execPath saat runtime = bun). */
export const bunBin = () => {
  const p = process.execPath || 'bun';
  return /(^|[/\\])bun(\.exe)?$/.test(p) ? p : 'bun';
};

const STATE_DIR = () => path.join(process.env.DB_DIR || 'db');
const STATE_FILE = () => path.join(STATE_DIR(), '.restart-state.json');

/** Batas restart beruntun — mencegah loop kalau kode baru langsung crash. */
export const RESTART_WINDOW_MS = 3 * 60 * 1000;
export const RESTART_MAX = 3;

/**
 * Catat percobaan restart. Mengembalikan { allowed, count, reason }.
 * Kalau kode baru crash 3x dalam 3 menit, restart ke-4 ditolak — lebih baik bot
 * hidup dengan kode lama daripada loop crash tanpa henti.
 */
export function checkRestartBudget({
  now = Date.now(),
  stateFile = STATE_FILE(),
  max = RESTART_MAX,
  windowMs = RESTART_WINDOW_MS
} = {}) {
  let state = { count: 0, since: now };
  try {
    const raw = JSON.parse(fs.readFileSync(stateFile, 'utf8'));
    if (raw && typeof raw.count === 'number' && typeof raw.since === 'number') state = raw;
  } catch {}

  // Jendela lewat → hitungan baru.
  if (now - state.since > windowMs) state = { count: 0, since: now };
  const count = state.count + 1;

  if (count > max) {
    const waitSec = Math.max(1, Math.ceil((windowMs - (now - state.since)) / 1000));
    return { allowed: false, count, reason: 'rate-limited', waitSec, stateFile };
  }

  try {
    fs.mkdirSync(path.dirname(stateFile), { recursive: true });
    fs.writeFileSync(stateFile, JSON.stringify({ count, since: state.since }), 'utf8');
  } catch {}

  return { allowed: true, count, stateFile };
}

/** Reset hitungan — dipanggil setelah bot terbukti hidup stabil. */
export function clearRestartBudget({ stateFile = STATE_FILE() } = {}) {
  try {
    fs.rmSync(stateFile, { force: true });
  } catch {}
}

/**
 * Spawn proses terpisah yang menunggu PID ini mati, lalu menjalankan watchdog.
 * Detached + setsid: tidak ikut mati saat terminal/session induk ditutup.
 *
 * Kenapa lewat scripts/watchdog.js dan bukan langsung `bun index.js`: kalau kode
 * baru crash saat boot, satu kali jalan berarti bot mati permanen. Watchdog
 * mengulang, lalu rollback git kalau crash-nya berulang.
 */
export function spawnRelauncher({
  pid = process.pid,
  cwd = process.cwd(),
  bun = bunBin(),
  entry = 'index.js',
  rollbackTo = null,
  maxAttempts = 4,
  stableMs = 120_000,
  env = process.env,
  logFile = path.join(os.tmpdir(), 'ambatron-restart.log')
} = {}) {
  const q = (s) => `'${String(s).replace(/'/g, `'\\''`)}'`;
  const watchdog = path.join(cwd, 'scripts', 'watchdog.js');

  const wdArgs = [
    String(pid),
    cwd,
    entry,
    rollbackTo || '-',
    String(maxAttempts),
    String(stableMs),
    logFile
  ];
  const cmd = [bun, watchdog, ...wdArgs].map(q).join(' ');

  // Windows tidak punya `setsid` maupun job control shell. Tidak perlu:
  // watchdog sendiri yang menunggu PID lama hilang (waitForParentGone), jadi
  // spawn langsung sudah cukup — dan tidak gagal seperti `sh -c` di sana.
  if (process.platform === 'win32') {
    const child = Bun.spawn([bun, watchdog, ...wdArgs], {
      cwd,
      env,
      stdin: 'ignore',
      stdout: 'ignore',
      stderr: 'ignore',
      detached: true
    });
    child.unref?.();
    return { pid: child.pid, logFile };
  }

  // Tunggu PID lama hilang (maks ~30s), lepas dari job control, lalu jalankan
  // watchdog. Output ditulis ke file: proses ini sudah tidak punya terminal.
  const script = [
    'i=0',
    `while kill -0 ${pid} 2>/dev/null; do`,
    '  i=$((i+1)); [ $i -gt 300 ] && break; sleep 0.1',
    'done',
    `cd ${q(cwd)} || exit 1`,
    `exec setsid ${cmd} >>${q(logFile)} 2>&1`
  ].join('\n');

  const child = Bun.spawn(['sh', '-c', script], {
    cwd,
    env,
    stdin: 'ignore',
    stdout: 'ignore',
    stderr: 'ignore',
    detached: true
  });
  child.unref?.();
  return { pid: child.pid, logFile };
}

/**
 * Minta restart. Mengembalikan rencana tanpa mengeksekusi exit, supaya pemanggil
 * bisa reply dulu.
 *
 * `launch` sengaja lazy: relauncher baru dibuat tepat sebelum proses ini dimatikan.
 * Kalau di-spawn saat planning lalu pemanggil gagal sebelum kill (reply melempar,
 * timeout, dsb), relauncher akan menunggu 30 detik lalu menyalakan bot KEDUA.
 *
 * @returns {{ mode: 'supervisor'|'relaunch'|'refused', supervisor?: string,
 *             budget: object, launch: null|(() => {pid:number, logFile:string}) }}
 */
export function planRestart({ supervisor = detectSupervisor(), budget, ...opts } = {}) {
  const b = budget || checkRestartBudget();
  if (!b.allowed) return { mode: 'refused', budget: b, supervisor, launch: null };

  // Di bawah supervisor, cukup exit — jangan spawn apa pun (bisa jadi dua bot).
  if (supervisor) return { mode: 'supervisor', supervisor, budget: b, launch: null };

  return {
    mode: 'relaunch',
    supervisor: null,
    budget: b,
    launch: () => spawnRelauncher(opts)
  };
}
