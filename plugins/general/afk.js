const handler = async (m, { text, reply }) => {
    const user = global.db?.data?.users?.[m.sender];
    if (!user) return reply(global.t('error.user_not_found'));

    const reason = text.trim();
    user.afk = Date.now();
    user.afkReason = reason;
    global.db.scheduleSave();

    const senderNum = m.realPhone || m.senderNumber || m.sender.split('@')[0].split(':')[0];
    const mentionJid = `${senderNum}@s.whatsapp.net`;
    const reasonSuffix = reason ? global.t('afk.reason_suffix', { reason }) : '';
    const caption = global.t('afk.set', { num: senderNum, reason: reasonSuffix });

    await m.reply(caption, { mentions: [mentionJid, m.sender] });
};

handler.command = ['afk'];
handler.limit = 1;
handler.help = ['afk [alasan]'];
handler.tags = ['general'];
export default handler;
