const handler = async (m, { text, args, command, isOwner, reply }) => {
    if (!isOwner) {
        return reply(global.t('owner.only'));
    }

    const chatId = m.chat;
    if (!global.db?.data?.chats) global.db.data.chats = {};
    if (!global.db.data.chats[chatId]) global.db.data.chats[chatId] = {};

    const chatData = global.db.data.chats[chatId];
    const cmd = command.toLowerCase();
    const action = (args[0] || '').toLowerCase();

    // Logika unmute
    if (cmd === 'unmutebot' || action === 'off' || action === 'buka' || action === 'unmute') {
        if (!chatData.isMuted) {
            return reply(global.t('mutebot.not_muted'));
        }
        chatData.isMuted = false;
        global.db?.scheduleSave();
        return reply(global.t('mutebot.unmuted'));
    }

    // Logika mute
    if (cmd === 'mutebot' || action === 'on' || action === 'mute') {
        if (chatData.isMuted) {
            return reply(global.t('mutebot.already_muted'));
        }
        chatData.isMuted = true;
        global.db?.scheduleSave();
        return reply(global.t('mutebot.muted'));
    }
};

handler.command = ['mutebot', 'unmutebot'];
handler.help = ['mutebot', 'unmutebot'];
handler.tags = ['tools'];
handler.desc = 'Membungkam / mengaktifkan respon bot di grup atau chat pribadi';
handler.owner = true;
handler.limit = false;
handler.delay = false;

export default handler;
