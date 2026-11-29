const handler = async (m, { text, reply, tu }) => {
    const user = global.db?.data?.users?.[m.sender];
    if (!user) return reply(tu('error.user_not_found'));

    const reason = text.trim();
    user.afk = Date.now();
    user.afkReason = reason;
    global.db.scheduleSave();

    const senderNum = m.realPhone || m.senderNumber || m.sender.split('@')[0].split(':')[0];
    const mentionJid = `${senderNum}@s.whatsapp.net`;
    const reasonSuffix = reason ? tu('afk.reason_suffix', { reason }) : '';
    const caption = tu('afk.set', { num: senderNum, reason: reasonSuffix });

    await m.reply(caption, { mentions: [mentionJid, m.sender] });
};

handler.command = ['afk'];
handler.limit = 1;
handler.help = ['afk [alasan]'];
handler.tags = ['general'];
export default handler;
