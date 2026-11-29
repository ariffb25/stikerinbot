import botmodeHandler from './botmode.js';
import { updateBotSettings } from '../../lib/settings.js';
const handler = async (m, extra) => {
    const tu = extra.tu || global.t;
    const { args, command, reply, isOwner } = extra;
    const sub = (args[0] || '').toLowerCase();
    const isEnable = command.toLowerCase() === 'on';

    if (
        sub === 'grup' || sub === 'group' || sub === 'gc' ||
        sub === 'bot' || sub === 'public' ||
        sub === 'anticall' || sub === 'call' ||
        sub === 'readchat'
    ) {
        return await botmodeHandler(m, extra);
    }

    if (sub === 'autoread') {
        const second = (args[1] || '').toLowerCase();
        if (!['status', 'story', 'sw'].includes(second)) return await botmodeHandler(m, extra);
    }

    if (sub === 'autoread' || sub === 'status' || sub === 'story' || sub === 'sw') {
        if (!isOwner) return reply(tu('owner.only'));
        updateBotSettings({ autoReadStatus: isEnable });
        return reply(isEnable ? tu('toggle.autoread_status_on') : tu('toggle.autoread_status_off'));
    }

    // ── FITUR KHUSUS GRUP (Bisa diatur oleh Admin Grup atau Owner) ───────────
    if (m.isGroup && ['welcome', 'leave', 'bye', 'detect', 'antilink', 'link', 'nsfw'].includes(sub)) {
        let access;
        try {
            const { resolveGroupAccess } = await import('../../lib/group_utils.js');
            access = await resolveGroupAccess(extra.conn || extra.client, m);
        } catch (_) {}

        if (!access?.isAdmin && !isOwner) {
            return reply(tu('toggle.group_admin_only'));
        }

        global.db.data.chats = global.db.data.chats || {};
        global.db.data.chats[m.chat] = global.db.data.chats[m.chat] || {};
        const chatData = global.db.data.chats[m.chat];

        if (sub === 'welcome') {
            chatData.welcome = isEnable;
            global.db.scheduleSave();
            return reply(tu('toggle.welcome', { status: isEnable ? tu('toggle.on') : tu('toggle.off') }));
        }
        if (sub === 'leave' || sub === 'bye') {
            chatData.leave = isEnable;
            global.db.scheduleSave();
            return reply(tu('toggle.leave', { status: isEnable ? tu('toggle.on') : tu('toggle.off') }));
        }
        if (sub === 'detect') {
            chatData.detect = isEnable;
            global.db.scheduleSave();
            return reply(tu('toggle.detect', { status: isEnable ? tu('toggle.on') : tu('toggle.off') }));
        }
        if (sub === 'antilink' || sub === 'link') {
            chatData.antiLink = isEnable;
            global.db.scheduleSave();
            return reply(tu('toggle.antilink', { status: isEnable ? tu('toggle.on') : tu('toggle.off') }));
        }
        if (sub === 'nsfw') {
            chatData.nsfw = isEnable;
            global.db.scheduleSave();
            return reply(tu('toggle.nsfw', { status: isEnable ? tu('toggle.on') : tu('toggle.off') }));
        }
    }

    if (isOwner) {
        await reply(tu('toggle.unknown_owner'));
    } else {
        await reply(tu('toggle.unknown_user'));
    }
};

handler.command = ['on', 'off'];
handler.help = ['on <fitur>', 'off <fitur>'];
handler.tags = ['tools'];
handler.desc = 'Nyalakan/matikan fitur (grup, bot, status, autoread, anticall)';
export default handler;
