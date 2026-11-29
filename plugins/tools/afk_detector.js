function formatDuration(ms, t) {
    const totalSec = Math.floor(ms / 1000);
    const h = Math.floor(totalSec / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    const s = totalSec % 60;
    const parts = [];
    if (h > 0) parts.push(t('time.hour', { n: h }));
    if (m > 0) parts.push(t('time.minute', { n: m }));
    parts.push(t('time.second', { n: s }));
    return parts.join(' ');
}

const handler = async (m, { tu = global.t } = {}) => {
    const text = m.cleanText || m.text || '';
    
    // Jangan proses jika ini perintah .afk itu sendiri
    if (/^[.\/!#$]\s*afk\b/i.test(text)) return false;

    const user = global.db?.data?.users?.[m.sender];

    // 1. CEK JIKA PENGIRIM SEDANG AFK (BERHENTI AFK)
    if (user?.afk && user.afk > 0) {
        const afkDuration = Date.now() - user.afk;
        const reason = user.afkReason || '';

        user.afk = -1;
        user.afkReason = '';
        global.db.scheduleSave();

        const senderNum = m.realPhone || m.senderNumber || m.sender.split('@')[0].split(':')[0];
        const mentionJid = `${senderNum}@s.whatsapp.net`;
        const reasonSuffix = reason ? ` ${tu('afk.returned_reason_suffix', { reason })}` : '';
        const caption = tu('afk.returned', { num: senderNum, reason_suffix: reasonSuffix, duration: formatDuration(afkDuration, tu) });

        await m.reply(caption, { mentions: [mentionJid, m.sender] });
    }

    // 2. CEK JIKA ADA USER YANG MENTION ATAU QUOTE ORANG YANG SEDANG AFK
    const targetJids = new Set([
        ...(m.mentionedJid || []),
        ...(m.quoted?.sender ? [m.quoted.sender] : [])
    ]);

    for (const jid of targetJids) {
        if (!jid || jid === m.sender) continue;
        const taggedUser = global.db?.data?.users?.[jid];

        if (taggedUser?.afk && taggedUser.afk > 0) {
            const afkDuration = Date.now() - taggedUser.afk;
            const reason = taggedUser.afkReason || tu('afk.no_reason');
            const taggedNum = jid.split('@')[0].split(':')[0];
            const mentionJid = `${taggedNum}@s.whatsapp.net`;

            const caption = tu('afk.dont_tag', { num: taggedNum, reason, duration: formatDuration(afkDuration, tu) });

            await m.reply(caption, { mentions: [mentionJid, jid] });
            break; // Cukup 1 peringatan per pesan
        }
    }

    return false;
};

handler.custom = true;
handler.tags = ['tools'];
export default handler;
