/**
 * test/maintenance_test.js — `.update`, `.restart`, `.reload`.
 * Bahasa: JavaScript (ESM, Bun). Target: lib/self_update.js, lib/self_restart.js,
 * plugins/owner/maintenance.js.
 *
 * Test update memakai git SUNGGUHAN di direktori sementara: init repo, bare origin,
 * commit baru dari clone kedua, lalu fast-forward. Itu satu-satunya cara
 * membuktikan gate dirty/diverged/rollback benar-benar bekerja — bukan mock.
 */

import { describe, expect, test, beforeEach, afterEach } from 'bun:test';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  runUpdate,
  defaultExec,
  rollbackUpdate,
  writePendingUpdate,
  readPendingUpdate,
  clearPendingUpdate
} from '../lib/self_update.js';
import {
  detectSupervisor,
  checkRestartBudget,
  clearRestartBudget,
  planRestart,
  spawnRelauncher
} from '../lib/self_restart.js';
import { decideAfterExit, parseWatchdogArgs, watchdogArgs } from '../lib/self_watchdog.js';

const tmpRoots = [];
const mkTmp = () => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'maint-test-'));
  tmpRoots.push(d);
  return d;
};

afterEach(() => {
  while (tmpRoots.length) {
    const d = tmpRoots.pop();
    try {
      fs.rmSync(d, { recursive: true, force: true });
    } catch {}
  }
});

/** git dengan identitas tetap — runner CI tidak punya user.name/email global. */
const git = (cwd, ...args) =>
  defaultExec(['git', '-c', 'user.name=Test', '-c', 'user.email=test@example.com', ...args], {
    cwd
  });

const writeFile = (dir, name, body) => {
  const p = path.join(dir, name);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, body);
  return p;
};

/**
 * Siapkan: origin bare + repo kerja yang tracking origin/main + clone kedua
 * untuk mendorong commit baru.
 */
async function makeRepo() {
  const base = mkTmp();
  const origin = path.join(base, 'origin.git');
  const work = path.join(base, 'work');
  const other = path.join(base, 'other');

  fs.mkdirSync(work, { recursive: true });
  expect((await git(base, 'init', '--bare', '-b', 'main', origin)).code).toBe(0);

  expect((await git(work, 'init', '-b', 'main')).code).toBe(0);
  writeFile(work, 'index.js', "console.log('v1');\n");
  writeFile(work, 'package.json', '{"name":"t","version":"1.0.0"}\n');
  expect((await git(work, 'add', '-A')).code).toBe(0);
  expect((await git(work, 'commit', '-m', 'v1')).code).toBe(0);
  expect((await git(work, 'remote', 'add', 'origin', origin)).code).toBe(0);
  expect((await git(work, 'push', '-u', 'origin', 'main')).code).toBe(0);

  expect((await git(base, 'clone', origin, other)).code).toBe(0);
  return { base, origin, work, other };
}

/** Commit baru di clone kedua lalu push ke origin. */
async function pushChange(other, { file = 'lib/new.js', body = 'export const x = 1;\n' } = {}) {
  writeFile(other, file, body);
  expect((await git(other, 'add', '-A')).code).toBe(0);
  expect((await git(other, 'commit', '-m', `add ${file}`)).code).toBe(0);
  expect((await git(other, 'push', 'origin', 'main')).code).toBe(0);
}

describe('runUpdate: lingkungan', () => {
  test('bukan git repo → no-git', async () => {
    const dir = mkTmp();
    const r = await runUpdate({ cwd: dir });
    expect(r.status).toBe('no-git');
  });

  test('repo tanpa remote → no-remote', async () => {
    const dir = mkTmp();
    await git(dir, 'init', '-b', 'main');
    writeFile(dir, 'a.txt', 'x');
    await git(dir, 'add', '-A');
    await git(dir, 'commit', '-m', 'init');
    const r = await runUpdate({ cwd: dir });
    expect(r.status).toBe('no-remote');
    expect(r.branch).toBe('main');
  });

  test('perubahan belum di-commit → dirty, dan repo tidak disentuh', async () => {
    const { work } = await makeRepo();
    await pushChange(path.join(path.dirname(work), 'other'));
    writeFile(work, 'index.js', "console.log('local edit');\n");

    const before = (await git(work, 'rev-parse', 'HEAD')).stdout;
    const r = await runUpdate({ cwd: work });

    expect(r.status).toBe('dirty');
    expect(r.dirtyCount).toBe(1);
    expect((await git(work, 'rev-parse', 'HEAD')).stdout).toBe(before);
    // Kerja lokal tetap utuh.
    expect(fs.readFileSync(path.join(work, 'index.js'), 'utf8')).toContain('local edit');
  });

  test('file untracked (db/, tmp/) bukan alasan menolak update', async () => {
    const { work } = await makeRepo();
    await pushChange(path.join(path.dirname(work), 'other'));
    writeFile(work, 'db/database.sqlite', 'binary-ish');

    const r = await runUpdate({ cwd: work });
    expect(r.status).toBe('updated');
  });
});

describe('runUpdate: alur update', () => {
  test('sudah terbaru → up-to-date tanpa mengubah HEAD', async () => {
    const { work } = await makeRepo();
    const before = (await git(work, 'rev-parse', 'HEAD')).stdout;
    const r = await runUpdate({ cwd: work });
    expect(r.status).toBe('up-to-date');
    expect((await git(work, 'rev-parse', 'HEAD')).stdout).toBe(before);
  });

  test('dryRun melihat commit baru tanpa menerapkannya', async () => {
    const { work } = await makeRepo();
    await pushChange(path.join(path.dirname(work), 'other'));
    const before = (await git(work, 'rev-parse', 'HEAD')).stdout;

    const r = await runUpdate({ cwd: work, dryRun: true });

    expect(r.status).toBe('updated');
    expect(r.dryRun).toBe(true);
    expect(r.count).toBe(1);
    expect(r.files).toContain('lib/new.js');
    expect((await git(work, 'rev-parse', 'HEAD')).stdout).toBe(before);
    expect(fs.existsSync(path.join(work, 'lib/new.js'))).toBe(false);
  });

  test('fast-forward nyata: file baru muncul, SHA bergerak', async () => {
    const { work, other } = await makeRepo();
    await pushChange(other);
    const before = (await git(work, 'rev-parse', 'HEAD')).stdout;

    const r = await runUpdate({ cwd: work });

    expect(r.status).toBe('updated');
    expect(r.count).toBe(1);
    expect(fs.existsSync(path.join(work, 'lib/new.js'))).toBe(true);
    const after = (await git(work, 'rev-parse', 'HEAD')).stdout;
    expect(after).not.toBe(before);
    // fast-forward: commit lama tetap nenek moyang HEAD baru
    expect((await git(work, 'merge-base', '--is-ancestor', before, after)).code).toBe(0);
  });

  test('commit lokal yang belum di-push → diverged, tidak dipaksa', async () => {
    const { work } = await makeRepo();
    await pushChange(path.join(path.dirname(work), 'other'));
    writeFile(work, 'local.txt', 'lokal');
    await git(work, 'add', '-A');
    await git(work, 'commit', '-m', 'local work');
    const before = (await git(work, 'rev-parse', 'HEAD')).stdout;

    const r = await runUpdate({ cwd: work });

    expect(r.status).toBe('diverged');
    expect(r.aheadCount).toBe(1);
    expect((await git(work, 'rev-parse', 'HEAD')).stdout).toBe(before);
  });
});

describe('runUpdate: install & rollback', () => {
  test('install hanya jalan kalau lockfile/manifest berubah', async () => {
    const { work, other } = await makeRepo();
    let installCalls = 0;
    const install = async () => {
      installCalls++;
      return { ok: true, output: '' };
    };
    const verify = async () => ({ ok: true, output: '' });

    // Perubahan yang TIDAK menyentuh lockfile.
    await pushChange(other, { file: 'lib/a.js' });
    const r1 = await runUpdate({ cwd: work, install, verify });
    expect(r1.status).toBe('updated');
    expect(r1.installed).toBe(false);
    expect(installCalls).toBe(0);

    // Perubahan yang menyentuh package.json.
    await pushChange(other, { file: 'package.json', body: '{"name":"t","version":"1.1.0"}\n' });
    const r2 = await runUpdate({ cwd: work, install, verify });
    expect(r2.status).toBe('updated');
    expect(r2.installed).toBe(true);
    expect(installCalls).toBe(1);
  });

  test('verifikasi gagal → rollback ke SHA lama, tree bersih', async () => {
    const { work, other } = await makeRepo();
    await pushChange(other);
    const before = (await git(work, 'rev-parse', 'HEAD')).stdout;

    const r = await runUpdate({
      cwd: work,
      install: async () => ({ ok: true, output: '' }),
      verify: async () => ({ ok: false, output: 'index.js: Unexpected token' })
    });

    expect(r.status).toBe('verify-failed');
    expect(r.rolledBack).toBe(true);
    expect((await git(work, 'rev-parse', 'HEAD')).stdout).toBe(before);
    expect(fs.existsSync(path.join(work, 'lib/new.js'))).toBe(false);
    // reset --hard: tidak menyisakan file baru yang setengah jadi.
    expect((await git(work, 'status', '--porcelain', '--untracked-files=no')).stdout).toBe('');
  });

  test('verifikasi gagal setelah install → depsStale ditandai, bukan didiamkan', async () => {
    const { work, other } = await makeRepo();
    await pushChange(other, { file: 'package.json', body: '{"name":"t","version":"3.0.0"}\n' });

    const r = await runUpdate({
      cwd: work,
      install: async () => ({ ok: true, output: '' }),
      verify: async () => ({ ok: false, output: 'boom' })
    });

    expect(r.status).toBe('verify-failed');
    expect(r.rolledBack).toBe(true);
    // node_modules sudah mengikuti lockfile baru sementara kode di-rollback —
    // pemanggil harus bisa memberi tahu itu ke owner.
    expect(r.depsStale).toBe(true);
  });

  test('verifikasi gagal tanpa install → depsStale false', async () => {
    const { work, other } = await makeRepo();
    await pushChange(other, { file: 'lib/z.js' });

    const r = await runUpdate({
      cwd: work,
      install: async () => ({ ok: true, output: '' }),
      verify: async () => ({ ok: false, output: 'boom' })
    });

    expect(r.status).toBe('verify-failed');
    expect(r.depsStale).toBe(false);
  });

  test('install gagal → rollback, tidak lanjut verifikasi', async () => {
    const { work, other } = await makeRepo();
    await pushChange(other, { file: 'package.json', body: '{"name":"t","version":"2.0.0"}\n' });
    const before = (await git(work, 'rev-parse', 'HEAD')).stdout;
    let verified = false;

    const r = await runUpdate({
      cwd: work,
      install: async () => ({ ok: false, output: 'error: lockfile had changes' }),
      verify: async () => {
        verified = true;
        return { ok: true, output: '' };
      }
    });

    expect(r.status).toBe('install-failed');
    expect(r.rolledBack).toBe(true);
    expect(verified).toBe(false);
    expect((await git(work, 'rev-parse', 'HEAD')).stdout).toBe(before);
  });

  test('fetch gagal (remote tak terjangkau) → fetch-failed, bukan crash', async () => {
    const { work } = await makeRepo();
    await git(work, 'remote', 'set-url', 'origin', path.join(path.dirname(work), 'missing.git'));
    const r = await runUpdate({ cwd: work, fetchTimeoutMs: 15000 });
    expect(r.status).toBe('fetch-failed');
    expect(typeof r.error).toBe('string');
  });
});

describe('detectSupervisor', () => {
  test('mengenali pm2, systemd, supervisord', () => {
    expect(detectSupervisor({ pm_id: '0' })).toBe('pm2');
    expect(detectSupervisor({ PM2_HOME: '/root/.pm2' })).toBe('pm2');
    expect(detectSupervisor({ INVOCATION_ID: 'abc' })).toBe('systemd');
    expect(detectSupervisor({ JOURNAL_STREAM: '9:123' })).toBe('systemd');
    expect(detectSupervisor({ SUPERVISOR_ENABLED: '1' })).toBe('supervisord');
  });

  test('tanpa supervisor → null (perlu relauncher)', () => {
    expect(detectSupervisor({})).toBe(null);
  });
});

describe('checkRestartBudget', () => {
  let stateFile;
  beforeEach(() => {
    stateFile = path.join(mkTmp(), 'state.json');
  });

  test('mengizinkan sampai batas, lalu menolak', () => {
    const now = 1_000_000;
    const results = [1, 2, 3, 4].map(() => checkRestartBudget({ now, stateFile, max: 3 }));
    expect(results.map((r) => r.allowed)).toEqual([true, true, true, false]);
    expect(results[3].reason).toBe('rate-limited');
    expect(results[3].waitSec).toBeGreaterThan(0);
  });

  test('jendela waktu lewat → hitungan reset', () => {
    const stateFile2 = path.join(mkTmp(), 'state.json');
    const t0 = 1_000_000;
    for (let i = 0; i < 3; i++) checkRestartBudget({ now: t0 + i, stateFile: stateFile2, max: 3 });
    expect(checkRestartBudget({ now: t0 + 10, stateFile: stateFile2, max: 3 }).allowed).toBe(false);
    // 3 menit lebih → boleh lagi
    const later = checkRestartBudget({
      now: t0 + 3 * 60 * 1000 + 1,
      stateFile: stateFile2,
      max: 3
    });
    expect(later.allowed).toBe(true);
    expect(later.count).toBe(1);
  });

  test('clearRestartBudget menghapus jejak', () => {
    checkRestartBudget({ now: 1, stateFile, max: 1 });
    clearRestartBudget({ stateFile });
    expect(fs.existsSync(stateFile)).toBe(false);
    expect(checkRestartBudget({ now: 2, stateFile, max: 1 }).allowed).toBe(true);
  });
});

describe('planRestart', () => {
  test('di bawah supervisor: cukup exit, tidak spawn proses baru', () => {
    const plan = planRestart({
      supervisor: 'pm2',
      budget: { allowed: true, count: 1 }
    });
    expect(plan.mode).toBe('supervisor');
    expect(plan.launch).toBe(null);
  });

  test('budget habis → refused, tidak spawn apa pun', () => {
    const plan = planRestart({
      supervisor: null,
      budget: { allowed: false, count: 4, waitSec: 42 }
    });
    expect(plan.mode).toBe('refused');
    expect(plan.launch).toBe(null);
  });

  test('relauncher LAZY: planning tidak men-spawn apa pun', () => {
    const dir = mkTmp();
    const marker = path.join(dir, 'never.txt');

    const plan = planRestart({
      supervisor: null,
      budget: { allowed: true, count: 1 },
      pid: 999_999,
      cwd: dir,
      bun: 'sh',
      entry: '-c',
      entryArgs: [`echo should-not-run > ${marker}`],
      logFile: path.join(dir, 'r.log')
    });

    expect(plan.mode).toBe('relaunch');
    expect(typeof plan.launch).toBe('function');
    // Belum dipanggil → belum ada proses. Ini yang mencegah bot kedua kalau
    // pemanggil batal sebelum kill.
    expect(fs.existsSync(marker)).toBe(false);
  });
});

describe('spawnRelauncher', () => {
  test('watchdog menunggu PID mati lalu menjalankan entry', async () => {
    const dir = mkTmp();
    const marker = path.join(dir, 'marker.txt');
    const logFile = path.join(dir, 'relaunch.log');

    // Entry palsu: tulis jejak lalu keluar 0. Watchdog harus menjalankannya
    // SETELAH PID lama hilang, dan berhenti sendiri karena exit 0.
    const bot = path.join(dir, 'bot.js');
    fs.writeFileSync(
      bot,
      `import fs from 'node:fs';\nfs.writeFileSync(${JSON.stringify(marker)}, 'launched');\n`
    );

    const launcher = spawnRelauncher({
      pid: 999_999, // tidak ada → watchdog langsung lanjut
      cwd: process.cwd(), // scripts/watchdog.js harus ada di sini
      entry: bot,
      env: process.env,
      logFile
    });

    expect(launcher.pid).toBeGreaterThan(0);

    let seen = false;
    for (let i = 0; i < 100 && !seen; i++) {
      await new Promise((r) => setTimeout(r, 100));
      seen = fs.existsSync(marker);
    }
    expect(seen).toBe(true);
    expect(fs.readFileSync(marker, 'utf8')).toBe('launched');
    // Watchdog mencatat keputusannya — bukti dia benar-benar yang menjalankan.
    const log = fs.readFileSync(logFile, 'utf8');
    expect(log).toContain('[watchdog');
    expect(log).toContain('bot keluar code=0');
  }, 30000);
});

describe('rollback update tertunda', () => {
  let savedDbDir;
  let dbDir;

  beforeEach(() => {
    savedDbDir = process.env.DB_DIR;
    dbDir = mkTmp();
    process.env.DB_DIR = dbDir;
  });

  afterEach(() => {
    if (savedDbDir === undefined) delete process.env.DB_DIR;
    else process.env.DB_DIR = savedDbDir;
  });

  test('tanpa penanda → no-pending, tidak menyentuh repo', async () => {
    const { work } = await makeRepo();
    const before = (await git(work, 'rev-parse', 'HEAD')).stdout;
    const r = await rollbackUpdate({ cwd: work });
    expect(r.status).toBe('no-pending');
    expect((await git(work, 'rev-parse', 'HEAD')).stdout).toBe(before);
  });

  test('penanda ditulis lalu dibaca apa adanya', () => {
    expect(writePendingUpdate({ from: 'aaaaaaa', to: 'bbbbbbb', at: 42 })).toBe(true);
    const p = readPendingUpdate();
    expect(p.from).toBe('aaaaaaa');
    expect(p.to).toBe('bbbbbbb');
    expect(p.at).toBe(42);
    clearPendingUpdate();
    expect(readPendingUpdate()).toBe(null);
  });

  test('penanda rusak / bukan JSON → diabaikan, bukan crash', () => {
    const f = path.join(dbDir, '.pending-update.json');
    fs.writeFileSync(f, '{bukan json');
    expect(readPendingUpdate()).toBe(null);
    fs.writeFileSync(f, JSON.stringify({ to: 'x' }));
    expect(readPendingUpdate()).toBe(null);
  });

  test('update yang crash saat boot → rollback mengembalikan kode & SHA', async () => {
    const { work, other } = await makeRepo();

    // Simulasikan `.update` yang berhasil: SHA asal dicatat.
    const fromSha = (await git(work, 'rev-parse', 'HEAD')).stdout;
    await pushChange(other, { file: 'lib/broken.js', body: 'export const broken = ;\n' });
    const up = await runUpdate({
      cwd: work,
      install: async () => ({ ok: true, output: '' }),
      // Verifikasi dibuat lolos: meniru kode yang valid saat build tapi crash saat boot.
      verify: async () => ({ ok: true, output: '' })
    });
    expect(up.status).toBe('updated');
    writePendingUpdate({ from: up.fromSha, to: up.toSha });

    // Boot "gagal" → owner menjalankan `.update rollback`.
    const r = await rollbackUpdate({
      cwd: work,
      install: async () => ({ ok: true, output: '' }),
      verify: async () => ({ ok: true, output: '' })
    });

    expect(r.status).toBe('rolled-back');
    expect((await git(work, 'rev-parse', 'HEAD')).stdout).toBe(fromSha);
    expect(fs.existsSync(path.join(work, 'lib/broken.js'))).toBe(false);
    // Penanda dibersihkan supaya rollback tidak diulang tanpa sengaja.
    expect(readPendingUpdate()).toBe(null);
  });

  test('rollback ikut install ulang kalau lockfile berubah', async () => {
    const { work, other } = await makeRepo();
    await pushChange(other, { file: 'package.json', body: '{"name":"t","version":"9.9.9"}\n' });
    const up = await runUpdate({
      cwd: work,
      install: async () => ({ ok: true, output: '' }),
      verify: async () => ({ ok: true, output: '' })
    });
    writePendingUpdate({ from: up.fromSha, to: up.toSha });

    let installs = 0;
    const r = await rollbackUpdate({
      cwd: work,
      install: async () => {
        installs++;
        return { ok: true, output: '' };
      },
      verify: async () => ({ ok: true, output: '' })
    });

    expect(r.status).toBe('rolled-back');
    expect(installs).toBe(1);
    const pkg = JSON.parse(fs.readFileSync(path.join(work, 'package.json'), 'utf8'));
    expect(pkg.version).toBe('1.0.0');
  });

  test('rollback tidak jalan kalau ada perubahan belum di-commit', async () => {
    const { work, other } = await makeRepo();
    await pushChange(other);
    const up = await runUpdate({
      cwd: work,
      install: async () => ({ ok: true, output: '' }),
      verify: async () => ({ ok: true, output: '' })
    });
    writePendingUpdate({ from: up.fromSha, to: up.toSha });

    writeFile(work, 'lib/manual.js', 'export const manual = 1;\n');
    await git(work, 'add', '-A');
    await git(work, 'commit', '-m', 'manual work after update');
    writeFile(work, 'index.js', "console.log('uncommitted');\n");

    const r = await rollbackUpdate({ cwd: work });
    expect(r.status).toBe('dirty');
    expect(r.dirtyCount).toBe(1);
    // Kerja manual tetap utuh.
    expect(fs.readFileSync(path.join(work, 'index.js'), 'utf8')).toContain('uncommitted');
  });
});

describe('decideAfterExit (watchdog)', () => {
  const base = { code: 1, ranMs: 500, attempts: 0 };

  test('exit 0 → berhenti, jangan restart', () => {
    expect(decideAfterExit({ ...base, code: 0 }).action).toBe('stop');
  });

  test('hidup lama lalu mati → restart dengan hitungan baru', () => {
    const d = decideAfterExit({ ...base, ranMs: 200_000, attempts: 2 });
    expect(d.action).toBe('restart');
    expect(d.attempts).toBe(0);
  });

  test('crash cepat berulang → rollback lalu restart sekali', () => {
    const d = decideAfterExit({
      ...base,
      attempts: 2,
      maxAttempts: 4,
      canRollback: true
    });
    expect(d.action).toBe('rollback-and-restart');
  });

  test('tanpa SHA rollback → tidak pernah rollback', () => {
    for (let a = 0; a < 4; a++) {
      const d = decideAfterExit({ ...base, attempts: a, maxAttempts: 4, canRollback: false });
      expect(d.action).not.toBe('rollback-and-restart');
    }
  });

  test('jatah habis → menyerah, bukan loop selamanya', () => {
    const d = decideAfterExit({ ...base, attempts: 3, maxAttempts: 4, canRollback: true });
    expect(d.action).toBe('give-up');
  });

  test('signal (code null sudah dinormalkan ke 1) tidak dianggap sukses', () => {
    // runBot() memetakan code null → 1; di sini pastikan 1 tidak berhenti.
    expect(decideAfterExit({ ...base, code: 1 }).action).toBe('restart');
  });
});

describe('parseWatchdogArgs / watchdogArgs', () => {
  test('argumen bolak-balik konsisten', () => {
    const argv = watchdogArgs({
      pid: 1234,
      cwd: '/srv/bot',
      entry: 'index.js',
      rollbackTo: 'abc1234',
      logFile: '/tmp/x.log'
    });
    const parsed = parseWatchdogArgs(argv);
    expect(parsed.parentPid).toBe(1234);
    expect(parsed.cwd).toBe('/srv/bot');
    expect(parsed.entry).toBe('index.js');
    expect(parsed.rollbackTo).toBe('abc1234');
    expect(parsed.logFile).toBe('/tmp/x.log');
  });

  test("'-' berarti tanpa rollback / tanpa log file", () => {
    const parsed = parseWatchdogArgs(['0', '/x', 'index.js', '-', '4', '1000', '-']);
    expect(parsed.rollbackTo).toBe(null);
    expect(parsed.logFile).toBe(null);
  });

  test('argumen kosong tetap menghasilkan nilai default yang aman', () => {
    const parsed = parseWatchdogArgs([]);
    expect(parsed.parentPid).toBe(0);
    expect(parsed.entry).toBe('index.js');
    expect(parsed.rollbackTo).toBe(null);
    expect(parsed.maxAttempts).toBeGreaterThan(1);
  });
});

describe('plugin maintenance: metadata & guard', () => {
  test('command terdaftar dan owner-only', async () => {
    const mod = await import('../plugins/owner/maintenance.js');
    const h = mod.default;
    expect(typeof h).toBe('function');
    expect(h.command).toEqual(['update', 'restart', 'reboot', 'reload', 'hotreload']);
    expect(h.owner).toBe(true);
    expect(h.tags).toEqual(['owner']);
    // Tidak boleh nyasar ke grup: restart dari grup akan mengganggu banyak orang.
    expect(h.group).toBe(false);
    expect(h.private).toBe(false);
  });

  test('.update check di folder non-git melaporkan no-git, bukan melempar', async () => {
    const mod = await import('../plugins/owner/maintenance.js');
    const dir = mkTmp();
    const cwd = process.cwd();
    const replies = [];
    try {
      process.chdir(dir);
      await mod.default(
        { chat: 'x', sender: 'y' },
        {
          command: 'update',
          args: ['check'],
          text: 'check',
          reply: async (t) => {
            replies.push(t);
          },
          tu: (k) => k
        }
      );
    } finally {
      process.chdir(cwd);
    }
    // Pesan pertama = status "mengecek", kedua = hasil.
    expect(replies.length).toBe(2);
    expect(replies[1]).toBe('update.no_git');
  });

  test('.reload memuat ulang plugin tanpa mematikan proses', async () => {
    const mod = await import('../plugins/owner/maintenance.js');
    const replies = [];
    await mod.default(
      { chat: 'x', sender: 'y' },
      {
        command: 'reload',
        args: [],
        text: '',
        reply: async (t) => {
          replies.push(t);
        },
        tu: (k, v) => `${k}:${v ? v.n : ''}`
      }
    );
    expect(replies.length).toBe(1);
    expect(replies[0].startsWith('reload.done:')).toBe(true);
    expect(Number(replies[0].split(':')[1])).toBeGreaterThan(0);
  });
});
