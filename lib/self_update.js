/**
 * lib/self_update.js — git pull + install + verify untuk command `.update`.
 * Bahasa: JavaScript (ESM, Bun). Target: repo ini (runtime Bun, git checkout).
 *
 * Semua eksekusi proses lewat `exec` yang bisa di-inject, jadi alurnya bisa diuji
 * tanpa menyentuh git/network sungguhan. Tidak ada efek samping saat di-import:
 * scripts/ci/smoke.js meng-import semua modul di lib/.
 *
 * Kenapa begini:
 *  - `git fetch` SEKALI, lalu bandingkan SHA lokal. `git pull` akan fetch lagi.
 *  - `merge --ff-only`: tidak pernah bikin merge commit, jadi rollback = satu reset.
 *  - Install HANYA kalau bun.lock/package.json berubah. Itu bagian paling lambat.
 *  - Verifikasi pakai `bun build` (~0.1s, seluruh import graph statis) bukan
 *    `bun run ci` (~6s + butuh ffmpeg). Update yang merusak import graph ditolak
 *    sebelum bot sempat mati, lalu di-rollback.
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

/** Binary bun yang sedang dipakai. `process.execPath` = bun saat jalan di Bun. */
export const bunBin = () => {
  const p = process.execPath || 'bun';
  return /(^|[/\\])bun(\.exe)?$/.test(p) ? p : 'bun';
};

/**
 * Jalankan perintah tanpa shell. Output dipotong supaya tidak membanjiri chat.
 * GIT_TERMINAL_PROMPT=0: jangan pernah menggantung menunggu prompt kredensial.
 */
export async function defaultExec(cmd, { timeoutMs = 60000, cwd = process.cwd() } = {}) {
  const proc = Bun.spawn(cmd, {
    cwd,
    stdin: 'ignore',
    stdout: 'pipe',
    stderr: 'pipe',
    env: { ...process.env, GIT_TERMINAL_PROMPT: '0', GIT_ASKPASS: '', GCM_INTERACTIVE: 'never' },
    signal: AbortSignal.timeout(timeoutMs)
  });

  const [stdout, stderr] = await Promise.all([
    new Response(proc.stdout).text(),
    new Response(proc.stderr).text()
  ]);
  const code = await proc.exited;
  return { code, stdout: stdout.trim(), stderr: stderr.trim() };
}

/** Verifikasi: bundle entry point ke direktori sementara. Cepat, dan menangkap
 *  syntax error maupun import yang rusak di seluruh graph statis. */
export async function defaultVerify({ cwd = process.cwd(), timeoutMs = 180000 } = {}) {
  const outdir = fs.mkdtempSync(path.join(os.tmpdir(), 'selfupdate-'));
  try {
    const r = await defaultExec(
      [bunBin(), 'build', '--target=bun', `--outdir=${outdir}`, 'index.js'],
      { cwd, timeoutMs }
    );
    return { ok: r.code === 0, output: (r.stderr || r.stdout || '').slice(0, 1200) };
  } catch (e) {
    return { ok: false, output: String(e?.message || e).slice(0, 1200) };
  } finally {
    fs.rmSync(outdir, { recursive: true, force: true });
  }
}

export async function defaultInstall({ cwd = process.cwd(), timeoutMs = 300000 } = {}) {
  const r = await defaultExec([bunBin(), 'install', '--frozen-lockfile'], { cwd, timeoutMs });
  return { ok: r.code === 0, output: (r.stderr || r.stdout || '').slice(0, 1200) };
}

/** File yang perubahannya menuntut install ulang. */
const INSTALL_TRIGGERS = ['bun.lock', 'package.json'];

const firstLine = (s) =>
  String(s || '')
    .split('\n')
    .find((l) => l.trim()) || '';

// ─── Penanda update tertunda ────────────────────────────────────────────────
// `bun build` hanya membuktikan import graph statis. Kode yang lolos bisa tetap
// crash saat boot (koneksi, native module, top-level await). Jadi sebelum restart
// kita catat SHA asal; kalau bot tidak pernah sampai hidup stabil, owner punya
// satu perintah untuk kembali: `.update rollback`.
const PENDING_FILE = () => path.join(process.env.DB_DIR || 'db', '.pending-update.json');

export function writePendingUpdate({ from, to, at = Date.now() } = {}) {
  try {
    const f = PENDING_FILE();
    fs.mkdirSync(path.dirname(f), { recursive: true });
    fs.writeFileSync(f, JSON.stringify({ from, to, at }), 'utf8');
    return true;
  } catch {
    return false;
  }
}

export function readPendingUpdate() {
  try {
    const raw = JSON.parse(fs.readFileSync(PENDING_FILE(), 'utf8'));
    if (raw && typeof raw.from === 'string' && raw.from.length >= 7) return raw;
  } catch {}
  return null;
}

export function clearPendingUpdate() {
  try {
    fs.rmSync(PENDING_FILE(), { force: true });
    return true;
  } catch {
    return false;
  }
}

/**
 * Kembalikan repo ke SHA sebelum update terakhir yang belum terbukti hidup.
 * @returns {Promise<{status:'no-pending'|'not-git'|'dirty'|'reset-failed'
 *                    |'install-failed'|'verify-failed'|'rolled-back',
 *                    from?:string, to?:string, error?:string, dirtyCount?:number}>}
 */
export async function rollbackUpdate({
  cwd = process.cwd(),
  exec = defaultExec,
  verify = defaultVerify,
  install = defaultInstall
} = {}) {
  const pending = readPendingUpdate();
  if (!pending) return { status: 'no-pending' };

  const git = (...args) => exec(['git', ...args], { cwd });
  const inside = await git('rev-parse', '--is-inside-work-tree');
  if (inside.code !== 0 || inside.stdout !== 'true') return { status: 'not-git' };

  const dirty = await git('status', '--porcelain', '--untracked-files=no');
  const dirtyCount = dirty.stdout ? dirty.stdout.split('\n').filter(Boolean).length : 0;
  if (dirtyCount > 0) return { status: 'dirty', from: pending.from, dirtyCount };

  // Lockfile ikut berubah di rentang ini? Kalau ya, dependency juga harus
  // dikembalikan, bukan cuma kode.
  const changed = await git('diff', '--name-only', pending.from, 'HEAD');
  const files = changed.stdout ? changed.stdout.split('\n').filter(Boolean) : [];
  const needInstall = files.some((f) => INSTALL_TRIGGERS.includes(f));

  const reset = await git('reset', '--hard', pending.from);
  if (reset.code !== 0) {
    return { status: 'reset-failed', from: pending.from, error: firstLine(reset.stderr) };
  }

  if (needInstall) {
    const r = await install({ cwd });
    if (!r.ok) {
      return { status: 'install-failed', from: pending.from, error: firstLine(r.output) };
    }
  }

  const v = await verify({ cwd });
  if (!v.ok) {
    return {
      status: 'verify-failed',
      from: pending.from,
      error: String(v.output || '').slice(0, 900)
    };
  }

  clearPendingUpdate();
  return { status: 'rolled-back', from: pending.from, to: pending.to };
}

/**
 * @returns {Promise<{
 *   status: 'no-git'|'no-remote'|'detached'|'dirty'|'fetch-failed'|'up-to-date'
 *         |'diverged'|'pull-failed'|'install-failed'|'verify-failed'|'updated',
 *   branch?: string, head?: string, from?: string, to?: string, count?: number,
 *   log?: string, files?: string[], installed?: boolean, rolledBack?: boolean,
 *   depsStale?: boolean, error?: string, dirtyCount?: number, aheadCount?: number
 * }>}
 */
export async function runUpdate({
  cwd = process.cwd(),
  dryRun = false,
  exec = defaultExec,
  verify = defaultVerify,
  install = defaultInstall,
  fetchTimeoutMs = 60000
} = {}) {
  const git = (...args) => exec(['git', ...args], { cwd });

  // 1. Harus git checkout.
  const inside = await git('rev-parse', '--is-inside-work-tree');
  if (inside.code !== 0 || inside.stdout !== 'true') return { status: 'no-git' };

  // 2. Branch nyata (bukan detached HEAD — ff-only tidak punya tujuan di sana).
  const branchRes = await git('rev-parse', '--abbrev-ref', 'HEAD');
  const branch = branchRes.stdout;
  if (branchRes.code !== 0 || !branch || branch === 'HEAD') return { status: 'detached' };

  // 3. Harus ada origin.
  const remote = await git('remote', 'get-url', 'origin');
  if (remote.code !== 0 || !remote.stdout) return { status: 'no-remote', branch };

  // 4. Jangan pernah menimpa kerja yang belum di-commit.
  //    -uno: file untracked (db/, tmp/, session_auth/) bukan alasan menolak.
  const dirty = await git('status', '--porcelain', '--untracked-files=no');
  if (dirty.code !== 0) return { status: 'fetch-failed', branch, error: firstLine(dirty.stderr) };
  const dirtyCount = dirty.stdout ? dirty.stdout.split('\n').filter(Boolean).length : 0;
  if (dirtyCount > 0) return { status: 'dirty', branch, dirtyCount };

  // 5. Satu kali fetch. --no-tags: tag di repo ini tidak dipakai untuk rilis.
  const fetched = await exec(
    ['git', 'fetch', '--no-tags', '--prune', '--quiet', 'origin', branch],
    { cwd, timeoutMs: fetchTimeoutMs }
  );
  if (fetched.code !== 0) {
    return { status: 'fetch-failed', branch, error: firstLine(fetched.stderr) };
  }

  const oldHeadRes = await git('rev-parse', 'HEAD');
  const newHeadRes = await git('rev-parse', `origin/${branch}`);
  if (oldHeadRes.code !== 0 || newHeadRes.code !== 0) {
    return { status: 'fetch-failed', branch, error: firstLine(newHeadRes.stderr) };
  }
  const from = oldHeadRes.stdout;
  const to = newHeadRes.stdout;
  const short = (sha) => sha.slice(0, 7);

  if (from === to) return { status: 'up-to-date', branch, head: short(from) };

  // 6. Lokal punya commit yang tidak ada di origin → bukan fast-forward.
  const aheadRes = await git('rev-list', '--count', `origin/${branch}..HEAD`);
  const aheadCount = Number(aheadRes.stdout || 0);
  if (aheadCount > 0) return { status: 'diverged', branch, aheadCount };

  const countRes = await git('rev-list', '--count', `HEAD..origin/${branch}`);
  const count = Number(countRes.stdout || 0);
  const logRes = await git(
    'log',
    '--oneline',
    '--no-decorate',
    '-n',
    '15',
    `HEAD..origin/${branch}`
  );
  const filesRes = await git('diff', '--name-only', 'HEAD', `origin/${branch}`);
  const files = filesRes.stdout ? filesRes.stdout.split('\n').filter(Boolean) : [];
  const log = logRes.stdout;

  if (dryRun) {
    return {
      status: 'updated',
      dryRun: true,
      branch,
      from: short(from),
      to: short(to),
      count,
      log,
      files
    };
  }

  // 7. Fast-forward. Tidak ada merge commit → rollback cukup satu reset.
  const merged = await git('merge', '--ff-only', `origin/${branch}`);
  if (merged.code !== 0) {
    return {
      status: 'pull-failed',
      branch,
      error: firstLine(merged.stderr) || firstLine(merged.stdout)
    };
  }

  // 8. Install hanya kalau lockfile/manifest ikut berubah.
  const installed = files.some((f) => INSTALL_TRIGGERS.includes(f));
  if (installed) {
    const r = await install({ cwd });
    if (!r.ok) {
      await git('reset', '--hard', from);
      return {
        status: 'install-failed',
        branch,
        from: short(from),
        to: short(to),
        error: firstLine(r.output),
        rolledBack: true
      };
    }
  }

  // 9. Verifikasi sebelum menyerahkan hidup bot ke kode baru.
  const v = await verify({ cwd });
  if (!v.ok) {
    await git('reset', '--hard', from);
    // Kalau tadi sempat install, node_modules sekarang mengikuti lockfile BARU
    // sementara kode sudah kembali ke yang lama. Itu biasanya masih jalan, tapi
    // bukan jaminan — tandai supaya pesan errornya jujur.
    return {
      status: 'verify-failed',
      branch,
      from: short(from),
      to: short(to),
      error: String(v.output || '').slice(0, 900),
      rolledBack: true,
      depsStale: installed
    };
  }

  return {
    status: 'updated',
    branch,
    from: short(from),
    to: short(to),
    // SHA panjang untuk rollback; short untuk tampilan.
    fromSha: from,
    toSha: to,
    count,
    log,
    files,
    installed
  };
}
