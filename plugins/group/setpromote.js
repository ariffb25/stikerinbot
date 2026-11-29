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
        const currentCustom = chat.sPromote
            ? global.t('setpromote.current', { msg: chat.sPromote })
            : global.t('setpromote.current_default');
        return reply(global.t('setpromote.usage', {
            current: currentCustom,
            cmd: usedPrefix + command
        }));
    }

    chat.sPromote = text.trim();
    global.db.scheduleSave();

    await reply(global.t('setpromote.saved'));
};

handler.command = ['setpromote', 'setp'];
handler.help = ['setpromote <teks>'];
handler.tags = ['group'];
handler.desc = 'Mengatur teks kustom saat member diangkat menjadi Admin grup';
handler.group = true;
handler.admin = true;
handler.limit = false;
export default handler;
