const handler = async (m, { text, usedPrefix, command, reply, tu }) => {
    if (!m.isGroup) {
        return reply(tu('error.group_only'));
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
        const currentCustom = chat.sDemote
            ? tu('setdemote.current', { msg: chat.sDemote })
            : tu('setdemote.current_default');
        return reply(tu('setdemote.usage', {
            current: currentCustom,
            cmd: usedPrefix + command
        }));
    }

    chat.sDemote = text.trim();
    global.db.scheduleSave();

    await reply(tu('setdemote.saved'));
};

handler.command = ['setdemote', 'setd'];
handler.help = ['setdemote <teks>'];
handler.tags = ['group'];
handler.desc = 'Mengatur teks kustom saat admin diturunkan menjadi member biasa di grup';
handler.group = true;
handler.admin = true;
handler.limit = false;
export default handler;
