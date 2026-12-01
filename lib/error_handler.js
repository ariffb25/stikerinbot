/**
 * Universal Error Handler — plugin & message dispatcher.
 * - User: pesan ramah, tidak ada detail teknis
 * - Owner: laporan lengkap via DM
 * Reaction ⏳/✅/❌ dikelola plugin_manager.js (manageReact=true untuk override).
 */

import './config.js';

const USER_FRIENDLY_ERROR_MSG = () => global.t('error.generic');

// ponytail: 60s per-error-signature window; drop it if owner wants every occurrence
const recentReports = new Map();
const REPORT_DEDUPE_MS = 60_000;
const MAX_RECENT_REPORTS = 200;

function isDuplicateReport(sig) {
  const now = Date.now();
  if (now - (recentReports.get(sig) || 0) < REPORT_DEDUPE_MS) return true;
  if (recentReports.size >= MAX_RECENT_REPORTS) {
    recentReports.delete(recentReports.keys().next().value);
  }
  recentReports.set(sig, now);
  return false;
}

export async function handlePluginError(err, m, extra = {}) {
  try {
    const client = extra.client || extra.conn;
    const isOwner = Boolean(m.isOwner !== undefined ? m.isOwner : extra.isOwner);
    const cmdName = extra.command || m.cleanText?.split(' ')?.[0] || 'Unknown';

    if (typeof m.react === 'function') {
      try {
        await m.react('❌');
      } catch (_) {}
    }

    if (m.reply) {
      await m.reply(USER_FRIENDLY_ERROR_MSG()).catch(() => {});
    } else if (extra.reply) {
      await extra.reply(USER_FRIENDLY_ERROR_MSG()).catch(() => {});
    }

    if (!client?.sendMessage) return;

    const senderNum = m.realPhone || m.senderNumber || m.sender?.split('@')?.[0] || 'Unknown';
    const senderName = m.name || m.pushName || senderNum;
    const chatTarget = extra.chatName || m.chat || 'Private Chat';
    const timeStr = new Date().toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' });
    // zapo-js melempar error bahasa Inggris (mis. "media upload failed with status 413");
    // terjemahan dilakukan per-penerima lewat `t` di buildReport.
    const rawMessage = err?.message || String(err);
    const upload = rawMessage.match(/^media upload failed with status (\d+)$/);
    const rawStack = (err?.stack || '').split('\n').slice(0, 8).join('\n');

    // Dibangun per-penerima agar bahasa laporan mengikuti `.lang` masing-masing owner.
    const buildReport = (t) => {
      const errorMessage = upload
        ? t(+upload[1] === 413 ? 'error.upload_too_large' : 'error.upload_failed', {
            code: upload[1]
          })
        : rawMessage;
      const stackTrace = rawStack.replaceAll(rawMessage, errorMessage);
      return (
        t('error.report_header') +
        t('error.report_command', { cmd: cmdName }) +
        t('error.report_sender', { name: senderName, num: senderNum }) +
        t('error.report_chat', { chat: chatTarget }) +
        t('error.report_time', { time: timeStr }) +
        t('error.report_error', { msg: errorMessage }) +
        (stackTrace ? t('error.report_stack', { stack: stackTrace }) : '')
      );
    };

    let recipients = (Array.isArray(global.owner) ? global.owner : [])
      .filter(Boolean)
      .map((num) => `${String(num).replace(/[^0-9]/g, '')}@s.whatsapp.net`);

    if (recipients.length === 0) {
      const selfRaw = client.user?.id || client.user?.jid || client._botJid || '';
      const selfNum = String(selfRaw)
        .split('@')[0]
        .split(':')[0]
        .replace(/[^0-9]/g, '');
      if (selfNum) recipients = [`${selfNum}@s.whatsapp.net`];
    }

    if (isDuplicateReport(`${cmdName}:${rawMessage}`)) return;
    for (const targetJid of recipients) {
      if (m.chat === targetJid && isOwner) continue;
      const reportMsg = buildReport((key, vars) => global.tu(key, vars, targetJid));
      client.sendMessage(targetJid, { text: reportMsg }).catch((e) => {
        console.error(`[ErrorHandler] Gagal kirim laporan ke ${targetJid}:`, e.message);
      });
    }
  } catch (e) {
    console.error('[ErrorHandler] Internal failure:', e);
  }
}
