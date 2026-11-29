import { resolveGroupAccess } from '../../lib/group_utils.js';

const handler = async (m, { args, command, reply }) => {
    if (!m.isGroup) {
        return reply(global.t('error.group_only'));
    }

    if (!global.db.data.chats[m.chat]) {
        global.db.data.chats[m.chat] = { isBanned: false, welcome: true, mute: false, antiLink: false };
    }
    const chat = global.db.data.chats[m.chat];

    const sub = (args[0] || '').toLowerCase();

    if (!sub || !['on', 'off', 'nyala', 'mati', 'status'].includes(sub)) {
        const txt = global.t('antilink.status_header') + '\n\n' +
            global.t('antilink.current_status', { status: chat.antiLink ? global.t('antilink.status_active') : global.t('antilink.status_inactive') }) + '\n\n' +
            global.t('antilink.hint_on', { cmd: command }) + '\n' +
            global.t('antilink.hint_off', { cmd: command }) + '\n\n' +
            global.t('antilink.desc');
        return reply(txt);
    }

    if (sub === 'status') {
        return reply(global.t('antilink.query_status', { status: chat.antiLink ? global.t('antilink.status_active') : global.t('antilink.status_inactive') }));
    }

    chat.antiLink = ['on', 'nyala'].includes(sub);
    global.db.scheduleSave();

    return reply(global.t('antilink.toggled', { status: chat.antiLink ? global.t('antilink.status_active') : global.t('antilink.status_inactive') }));
};

handler.command = ['antilink', 'antilinkgc', 'nolink'];
handler.help = ['antilink <on/off>'];
handler.tags = ['group'];
handler.desc = 'Aktifkan/matikan anti-link di grup (Admin only)';
handler.group = true;
handler.admin = true;
handler.limit = false;
export default handler;
