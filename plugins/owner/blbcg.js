const handler = async (m, { client, from, text, args, command, isOwner, reply }) => {
    if (!isOwner) return reply(global.t('owner.only'));

    const cmd = command.toLowerCase();
    const subAction = (args[0] || '').toLowerCase();

    if (!global.db.data.settings) global.db.data.settings = {};
    if (!Array.isArray(global.db.data.settings.bcgBlacklist)) {
        global.db.data.settings.bcgBlacklist = [];
    }

    const blList = global.db.data.settings.bcgBlacklist;

    // ─── LIST BLACKLIST BCG (.listblbcg / .blbcg list) ────────────────────────
    if (cmd === 'listblbcg' || subAction === 'list') {
        if (blList.length === 0) {
            return reply(global.t('blbcg.list_empty'));
        }

        let txt = global.t('blbcg.list_header', { n: blList.length }) + '\n\n';
        blList.forEach((jid, i) => {
            const chatObj = global.db.data.chats?.[jid];
            const name = chatObj?.subject || chatObj?.name || jid;
            txt += global.t('blbcg.list_row', { i: i + 1, name, jid }) + '\n\n';
        });
        txt += global.t('blbcg.list_footer');
        return reply(txt.trim());
    }

    // ─── DEL / HAPUS DARI BLACKLIST (.delblbcg / .blbcg del) ──────────────────
    if (cmd === 'delblbcg' || ['del', 'delete', 'remove', 'hapus'].includes(subAction)) {
        let targetJid = (subAction && !['del', 'delete', 'remove', 'hapus'].includes(subAction) ? subAction : args[1]) || (m.isGroup ? from : '');

        if (!targetJid) {
            return reply(global.t('blbcg.del_no_target'));
        }

        const idx = blList.indexOf(targetJid);
        if (idx === -1) {
            return reply(global.t('blbcg.not_in_list', { jid: targetJid }));
        }

        blList.splice(idx, 1);
        global.db.scheduleSave();
        return reply(global.t('blbcg.del_success', { jid: targetJid }));
    }

    // ─── ADD / TAMBAH KE BLACKLIST (.addblbcg) ────────────────────────────────
    let targetJid = text.trim();
    if (!targetJid && m.isGroup) {
        targetJid = from;
    }

    if (!targetJid || !targetJid.endsWith('@g.us')) {
        return reply(global.t('blbcg.add_no_target'));
    }

    if (blList.includes(targetJid)) {
        return reply(global.t('blbcg.already_in_list', { jid: targetJid }));
    }

    blList.push(targetJid);
    global.db.scheduleSave();

    const groupName = global.db.data.chats?.[targetJid]?.subject || targetJid;
    await reply(global.t('blbcg.add_success', { name: groupName, jid: targetJid }));
};

handler.command = ['addblbcg', 'delblbcg', 'listblbcg', 'blbcg'];
handler.help = ['blbcg'];
handler.tags = ['owner'];
handler.desc = 'Kelola daftar grup yang dikecualikan (blacklist) dari broadcast group';
handler.owner = true;
export default handler;
