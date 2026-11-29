const handler = async (m, { text, usedPrefix, command, reply }) => {
    if (!m.isGroup) {
        return reply(global.t('error.group_only'));
    }

    if (!global.db?.data?.chats) {
        if (!global.db) global.db = { data: {} };
        if (!global.db.data) global.db.data = {};
        global.db.data.chats = {};
    }

    if (!global.db.data.chats[m.chat]) {
        global.db.data.chats[m.chat] = { isBanned: false, welcome: true, mute: false };
    }

    const chat = global.db.data.chats[m.chat];

    if (!text) {
        const currentCustom = chat.sWelcome
            ? global.t('setwelcome.current', { msg: chat.sWelcome })
            : global.t('setwelcome.current_default');
        return reply(global.t('setwelcome.usage', {
            current: currentCustom,
            cmd: usedPrefix + command
        }));
    }

    chat.sWelcome = text.trim();
    chat.welcome = true;
    global.db.scheduleSave();

    await reply(global.t('setwelcome.saved'));
};

handler.command = ['setwelcome', 'setw'];
handler.help = ['setwelcome <teks>'];
handler.tags = ['group'];
handler.desc = 'Mengatur teks kustom sambutan member baru di grup';
handler.group = true;
handler.admin = true;
handler.limit = false;
export default handler;
