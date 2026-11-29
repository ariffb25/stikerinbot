/**
 * Universal Error Handler — plugin & message dispatcher.
 * - User: pesan ramah, tidak ada detail teknis
 * - Owner: laporan lengkap via DM
 * Reaction ⏳/✅/❌ dikelola plugin_manager.js (manageReact=true untuk override).
 */

import './config.js';

const USER_FRIENDLY_ERROR_MSG = () => global.t('error.generic');

export async function handlePluginError(err, m, extra = {}) {
  try {
    const client = extra.client || extra.conn;
    const isOwner = Boolean(m.isOwner !== undefined ? m.isOwner : extra.isOwner);
    const cmdName = extra.command || m.cleanText?.split(' ')?.[0] || 'Unknown';

    if (typeof m.react === 'function') {
      try { await m.react('❌'); } catch (_) {}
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
    const errorMessage = err?.message || String(err);
    const stackTrace = (err?.stack || '').split('\n').slice(0, 8).join('\n');

    const reportMsg =
      global.t('error.report_header') +
      global.t('error.report_command', { cmd: cmdName }) +
      global.t('error.report_sender', { name: senderName, num: senderNum }) +
      global.t('error.report_chat', { chat: chatTarget }) +
      global.t('error.report_time', { time: timeStr }) +
      global.t('error.report_error', { msg: errorMessage }) +
      (stackTrace ? global.t('error.report_stack', { stack: stackTrace }) : '');

    let recipients = (Array.isArray(global.owner) ? global.owner : [])
      .filter(Boolean)
      .map((num) => `${String(num).replace(/[^0-9]/g, '')}@s.whatsapp.net`);

    if (recipients.length === 0) {
      const selfRaw = client.user?.id || client.user?.jid || client._botJid || '';
      const selfNum = String(selfRaw).split('@')[0].split(':')[0].replace(/[^0-9]/g, '');
      if (selfNum) recipients = [`${selfNum}@s.whatsapp.net`];
    }

    for (const targetJid of recipients) {
      if (m.chat === targetJid && isOwner) continue;
      client.sendMessage(targetJid, { text: reportMsg }).catch((e) => {
        console.error(`[ErrorHandler] Gagal kirim laporan ke ${targetJid}:`, e.message);
      });
    }
  } catch (e) {
    console.error('[ErrorHandler] Internal failure:', e);
  }
}
