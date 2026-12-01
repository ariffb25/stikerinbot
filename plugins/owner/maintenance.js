/**
 * plugins/owner/maintenance.js — `.update`, `.restart`, `.reload` untuk owner.
 * Bahasa: JavaScript (ESM, Bun). Target: repo ini (Bun + git checkout + pm2/systemd/nohup).
 *
 * Kenapa dipisah dari plugin lain: ketiganya menyentuh proses yang sedang hidup,
 * jadi urutannya penting — reply dulu, baru mati. Kalau dibalik, konfirmasi ikut
 * hilang bersama prosesnya dan owner tidak tahu apa yang terjadi.
 */

import { runUpdate, rollbackUpdate, writePendingUpdate } from '../../lib/self_update.js';
import { planRestart, checkRestartBudget, RESTART_MAX } from '../../lib/self_restart.js';

/** Beri waktu pesan terkirim sebelum proses dimatikan. */
const REPLY_FLUSH_MS = 1200;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const shortList = (files, n = 8) => {
  if (!files.length) return '-';
  const head = files.slice(0, n).map((f) => `  • ${f}`);
  if (files.length > n) head.push(`  • … +${files.length - n} file`);
  return head.join('\n');
};

/** Ringkas hasil runUpdate jadi teks siap kirim. */
function renderUpdate(r, tu) {
  switch (r.status) {
    case 'no-git':
      return tu('update.no_git');
    case 'no-remote':
      return tu('update.no_remote', { branch: r.branch });
    case 'detached':
      return tu('update.detached');
    case 'dirty':
      return tu('update.dirty', { n: r.dirtyCount });
    case 'diverged':
      return tu('update.diverged', { branch: r.branch, n: r.aheadCount });
    case 'fetch-failed':
      return tu('update.fetch_failed', { error: r.error || '-' });
    case 'up-to-date':
      return tu('update.up_to_date', { branch: r.branch, head: r.head });
    case 'pull-failed':
      return tu('update.pull_failed', { error: r.error || '-' });
    case 'install-failed':
      return tu('update.install_failed', {
        from: r.from,
        to: r.to,
        error: r.error || '-',
        rollback: r.rolledBack ? tu('update.rolled_back') : ''
      });
    case 'verify-failed':
      return tu('update.verify_failed', {
        from: r.from,
        to: r.to,
        error: r.error || '-',
        deps: r.depsStale ? tu('update.deps_stale') : '',
        rollback: r.rolledBack ? tu('update.rolled_back') : ''
      });
    case 'updated': {
      if (r.dryRun) {
        return tu('update.preview', {
          branch: r.branch,
          from: r.from,
          to: r.to,
          n: r.count,
          log: r.log || '-',
          files_n: (r.files || []).length,
          files: shortList(r.files || [])
        });
      }
      return tu('update.updated', {
        branch: r.branch,
        from: r.from,
        to: r.to,
        n: r.count,
        log: r.log || '-',
        install: r.installed ? tu('update.install_ran') : tu('update.install_skipped')
      });
    }
    default:
      return tu('update.unknown', { status: r.status });
  }
}

/** Ringkas hasil rollbackUpdate jadi teks siap kirim. */
function renderRollback(r, tu) {
  switch (r.status) {
    case 'no-pending':
      return tu('update.rollback_no_pending');
    case 'not-git':
      return tu('update.no_git');
    case 'dirty':
      return tu('update.dirty', { n: r.dirtyCount });
    case 'reset-failed':
      return tu('update.rollback_failed', { from: r.from || '-', error: r.error || '-' });
    case 'install-failed':
      return tu('update.rollback_install_failed', { from: r.from || '-', error: r.error || '-' });
    case 'verify-failed':
      return tu('update.rollback_verify_failed', { from: r.from || '-', error: r.error || '-' });
    default:
      return tu('update.unknown', { status: r.status });
  }
}

const handler = async (m, { command, args, reply, tu }) => {
  const cmd = command.toLowerCase();
  const sub = (args[0] || '').toLowerCase();

  /** Nyalakan relauncher (kalau perlu) lalu matikan proses ini dengan SIGTERM. */
  const shutdownNow = async (plan) => {
    // Relauncher dibuat detik-detik terakhir — lihat komentar planRestart().
    if (plan.launch) {
      try {
        plan.launch();
      } catch {
        // Gagal spawn relauncher: jangan matikan bot, kalau tidak dia tidak hidup lagi.
        return reply(tu('restart.launch_failed'));
      }
    }
    await sleep(REPLY_FLUSH_MS);
    // SIGTERM memicu handler shutdown di lib/database.js: flush DB, lalu exit.
    process.kill(process.pid, 'SIGTERM');
  };

  // ─── .update rollback ─────────────────────────────────────────────────────
  // Dipakai kalau kode baru lolos verifikasi tapi crash saat boot, sehingga bot
  // tidak pernah sempat menjawab apa pun selain lewat jalur ini setelah owner
  // memperbaikinya manual. Juga jalan normal kalau update sebelumnya belum stabil.
  if (cmd === 'update' && ['rollback', 'undo', 'revert', 'balik'].includes(sub)) {
    await reply(tu('update.rollback_running'));

    const r = await rollbackUpdate();

    if (r.status === 'rolled-back') {
      await reply(tu('update.rollback_done', { from: r.from, to: r.to }));
      const plan = planRestart({ budget: checkRestartBudget() });
      if (plan.mode === 'refused') {
        return reply(tu('restart.rate_limited', { max: RESTART_MAX, wait: plan.budget.waitSec }));
      }
      return shutdownNow(plan);
    }

    return reply(renderRollback(r, tu));
  }

  // ─── .update [check] ──────────────────────────────────────────────────────
  if (cmd === 'update') {
    const dryRun = ['check', 'preview', 'dry', 'cek'].includes(sub);

    await reply(dryRun ? tu('update.checking') : tu('update.running'));

    const result = await runUpdate({ dryRun });

    if (result.status !== 'updated' || result.dryRun) {
      return reply(renderUpdate(result, tu));
    }

    // Sukses: lapor dulu, baru restart supaya kode baru yang jalan.
    await reply(renderUpdate(result, tu));

    // Catat SEBELUM restart: kalau generasi baru crash terus, watchdog memakai SHA
    // ini untuk rollback sendiri, dan `.update rollback` bisa dipakai manual.
    writePendingUpdate({ from: result.fromSha, to: result.toSha });

    const plan = planRestart({ budget: checkRestartBudget(), rollbackTo: result.fromSha });
    if (plan.mode === 'refused') {
      return reply(tu('restart.rate_limited', { max: RESTART_MAX, wait: plan.budget.waitSec }));
    }

    return shutdownNow(plan);
  }

  // ─── .restart ─────────────────────────────────────────────────────────────
  if (cmd === 'restart' || cmd === 'reboot') {
    const plan = planRestart({ budget: checkRestartBudget() });

    if (plan.mode === 'refused') {
      return reply(tu('restart.rate_limited', { max: RESTART_MAX, wait: plan.budget.waitSec }));
    }

    const mode = plan.mode === 'supervisor' ? plan.supervisor : tu('restart.mode_relaunch');
    await reply(tu('restart.going_down', { mode, n: plan.budget.count, max: RESTART_MAX }));

    return shutdownNow(plan);
  }

  // ─── .reload — plugin & locale saja, proses tetap hidup ───────────────────
  if (cmd === 'reload' || cmd === 'hotreload') {
    const t0 = Date.now();
    const { loadPlugins } = await import('../../lib/plugin_manager.js');
    const { reloadLocale } = await import('../../lib/i18n.js');

    await reloadLocale();
    const plugins = await loadPlugins();

    return reply(
      tu('reload.done', {
        n: plugins.length,
        ms: Date.now() - t0
      })
    );
  }
};

handler.command = ['update', 'restart', 'reboot', 'reload', 'hotreload'];
handler.help = ['update [check]', 'restart', 'reload'];
handler.tags = ['owner'];
handler.desc = 'Update dari git, restart proses, atau reload plugin tanpa mematikan bot';
handler.owner = true;
handler.group = false;
handler.private = false;

export default handler;
