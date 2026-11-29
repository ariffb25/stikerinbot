import { resolveGroupAccess } from '../../lib/group_utils.js';

const handler = async (m, { args, command, reply, tu }) => {
    if (!m.isGroup) {
        return reply(tu('error.group_only'));
    }

    if (!global.db.data.chats[m.chat]) {
        global.db.data.chats[m.chat] = { isBanned: false, welcome: true, mute: false, antiLink: false };
    }
    const chat = global.db.data.chats[m.chat];

    const sub = (args[0] || '').toLowerCase();

    if (!sub || !['on', 'off', 'nyala', 'mati', 'status'].includes(sub)) {
        const txt = tu('antilink.status_header') + '\n\n' +
            tu('antilink.current_status', { status: chat.antiLink ? tu('antilink.status_active') : tu('antilink.status_inactive') }) + '\n\n' +
            tu('antilink.hint_on', { cmd: command }) + '\n' +
            tu('antilink.hint_off', { cmd: command }) + '\n\n' +
            tu('antilink.desc');
        return reply(txt);
    }

    if (sub === 'status') {
        return reply(tu('antilink.query_status', { status: chat.antiLink ? tu('antilink.status_active') : tu('antilink.status_inactive') }));
    }

    chat.antiLink = ['on', 'nyala'].includes(sub);
    global.db.scheduleSave();

    return reply(tu('antilink.toggled', { status: chat.antiLink ? tu('antilink.status_active') : tu('antilink.status_inactive') }));
};

handler.command = ['antilink', 'antilinkgc', 'nolink'];
handler.help = ['antilink <on/off>'];
handler.tags = ['group'];
handler.desc = 'Aktifkan/matikan anti-link di grup (Admin only)';
handler.group = true;
handler.admin = true;
handler.limit = false;
export default handler;
