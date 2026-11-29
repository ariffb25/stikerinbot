/**
 * setmsg.js — satu handler untuk setwelcome / setleave / setpromote / setdemote
 * (dulu 4 file near-identical)
 */
const TARGETS = {
    setwelcome: { field: 'sWelcome', ns: 'setwelcome', enableField: 'welcome' },
    setw: { field: 'sWelcome', ns: 'setwelcome', enableField: 'welcome' },
    setleave: { field: 'sBye', ns: 'setleave' },
    setbye: { field: 'sBye', ns: 'setleave' },
    setkeluar: { field: 'sBye', ns: 'setleave' },
    setpromote: { field: 'sPromote', ns: 'setpromote' },
    setp: { field: 'sPromote', ns: 'setpromote' },
    setdemote: { field: 'sDemote', ns: 'setdemote' },
    setd: { field: 'sDemote', ns: 'setdemote' }
};

const handler = async (m, { text, usedPrefix, command, reply, tu }) => {
    if (!m.isGroup) {
        return reply(tu('error.group_only'));
    }

    const target = TARGETS[command];
    if (!target) return;

    if (!global.db?.data?.chats) {
        if (!global.db) global.db = { data: {} };
        if (!global.db.data) global.db.data = {};
        global.db.data.chats = {};
    }

    if (!global.db.data.chats[m.chat]) {
        global.db.data.chats[m.chat] = { isBanned: false, welcome: true, mute: false };
    }

    const chat = global.db.data.chats[m.chat];
    const { field, ns, enableField } = target;

    if (!text) {
        const currentCustom = chat[field]
            ? tu(`${ns}.current`, { msg: chat[field] })
            : tu(`${ns}.current_default`);
        return reply(tu(`${ns}.usage`, {
            current: currentCustom,
            cmd: usedPrefix + command
        }));
    }

    chat[field] = text.trim();
    if (enableField) chat[enableField] = true;
    global.db.scheduleSave();

    await reply(tu(`${ns}.saved`));
};

handler.command = Object.keys(TARGETS);
handler.help = ['setwelcome <teks>', 'setleave <teks>', 'setpromote <teks>', 'setdemote <teks>'];
handler.tags = ['group'];
handler.desc = 'Mengatur teks kustom sambutan, perpisahan, promote, dan demote grup';
handler.group = true;
handler.admin = true;
export default handler;
