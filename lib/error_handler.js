/**
 * Universal Error Handler untuk Plugin & Message Dispatcher
 * - User menerima pesan ramah tanpa kode error teknis
 * - Owner menerima laporan error lengkap (pesan & stack trace) via DM/private chat
 */

const USER_FRIENDLY_ERROR_MSG = '⚠️ Terjadi kendala saat memproses permintaan. Silakan coba lagi nanti ya!';

export async function handlePluginError(err, m, extra = {}) {
  try {
    const client = extra.client || extra.conn;
    const isOwner = Boolean(m.isOwner !== undefined ? m.isOwner : extra.isOwner);
    const cmdName = extra.command || m.cleanText?.split(' ')?.[0] || 'Unknown';

    // React emoji ❌ merah saat error
    if (typeof m.react === 'function') {
      m.react('❌').catch(() => {});
    }

    // 1. Pesan ke user yang memanggil fitur
    if (isOwner) {
      // Jika pengirim adalah Owner sendiri, tampilkan info error langsung agar mudah debug
      const ownerReplyMsg = `❌ *Terjadi Error (Mode Owner):*\n${err?.message || err}`;
      if (m.reply) {
        await m.reply(ownerReplyMsg).catch(() => {});
      } else if (extra.reply) {
        await extra.reply(ownerReplyMsg).catch(() => {});
      }
    } else {
      // Pengguna biasa hanya menerima pesan ramah
      if (m.reply) {
        await m.reply(USER_FRIENDLY_ERROR_MSG).catch(() => {});
      } else if (extra.reply) {
        await extra.reply(USER_FRIENDLY_ERROR_MSG).catch(() => {});
      }
    }

    // 2. Kirim laporan error detail ke nomor-nomor Owner via Private Chat
    if (!client?.sendMessage) return;

    const senderNum = m.realPhone || m.senderNumber || m.sender?.split('@')?.[0] || 'Unknown';
    const senderName = m.name || m.pushName || senderNum;
    const chatTarget = extra.chatName || m.chat || 'Private Chat';
    const timeStr = new Date().toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' });

    const errorMessage = err?.message || String(err);
    const stackTrace = (err?.stack || '').split('\n').slice(0, 8).join('\n');

    const reportMsg =
      `🚨 *LAPORAN ERROR SISTEM*\n\n` +
      `📌 *Fitur / Perintah:* ${cmdName}\n` +
      `👤 *Pengirim:* ${senderName} (+${senderNum})\n` +
      `👥 *Chat:* ${chatTarget}\n` +
      `🕒 *Waktu:* ${timeStr} WIB\n\n` +
      `⚠️ *Pesan Error:*\n${errorMessage}` +
      (stackTrace ? `\n\n📋 *Stack Trace:*\n\`\`\`\n${stackTrace}\n\`\`\`` : '');

    const owners = Array.isArray(global.owner) ? global.owner : [];
    for (const ownerNum of owners) {
      if (!ownerNum) continue;
      const ownerJid = `${ownerNum}@s.whatsapp.net`;
      // Jangan kirim laporan ke owner jika pemanggilnya sudah di chat owner itu sendiri
      if (m.chat === ownerJid && isOwner) continue;

      client.sendMessage(ownerJid, { text: reportMsg }).catch((e) => {
        console.error(`[ErrorHandler] Gagal mengirim laporan ke owner (${ownerNum}):`, e.message);
      });
    }
  } catch (globalCatchErr) {
    console.error('[Universal Error Handler Internal Failure]:', globalCatchErr);
  }
}
