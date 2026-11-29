const INVITE_REGEX = /chat\.whatsapp\.com\/([0-9A-Za-z]{20,24})/i;

const handler = async (m, { client, text, isOwner, reply }) => {
    if (!isOwner) {
        return reply(global.t('owner.only'));
    }

    const input = (text || m.quoted?.text || '').trim();
    const match = input.match(INVITE_REGEX);

    if (!match) {
        return reply(global.t('join.no_link'));
    }

    const inviteCode = match[1];

    if (!client?.group?.joinGroupViaInvite) {
        return reply(global.t('join.no_support'));
    }

    const res = await client.group.joinGroupViaInvite(inviteCode);
        const groupJid = res?.jid || res?.id || (typeof res === 'string' ? res : '');

        if (!groupJid) {
            return reply(global.t('join.processed'));
        }

        if (!global.db.data.chats[groupJid]) {
            global.db.data.chats[groupJid] = {};
        }
        global.db.data.chats[groupJid].joinedAt = Date.now();
        global.db.scheduleSave();

        await reply(global.t('join.joined', { jid: groupJid }));

        try {
            await client.sendMessage(groupJid, { text: global.t('join.welcome') });
        } catch (e) {}
};

handler.command = ['join', 'joingc', 'masuk'];
handler.help = ['join <link>'];
handler.tags = ['owner'];
handler.desc = 'Memasukkan bot ke grup via link undangan';
handler.owner = true;
export default handler;
