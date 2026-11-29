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
        const currentCustom = chat.sBye
            ? tu('setleave.current', { msg: chat.sBye })
            : tu('setleave.current_default');
        return reply(tu('setleave.usage', {
            current: currentCustom,
            cmd: usedPrefix + command
        }));
    }

    chat.sBye = text.trim();
    global.db.scheduleSave();

    await reply(tu('setleave.saved'));
};

handler.command = ['setleave', 'setbye', 'setkeluar'];
handler.help = ['setleave <teks>'];
handler.tags = ['group'];
handler.desc = 'Mengatur teks kustom saat member keluar dari grup';
handler.group = true;
handler.admin = true;
handler.limit = false;
export default handler;
