import fs from 'fs';
import botmodeHandler from './botmode.js';

const AUTH_DIR_NAME = process.env.SESSION_DIR || 'session_auth';
const SETTING_FILE = './db/settings-' + AUTH_DIR_NAME + '.json';

function setAutoReadStatusSetting(enabled) {
    let data = {};
    if (fs.existsSync(SETTING_FILE)) {
        try { data = JSON.parse(fs.readFileSync(SETTING_FILE, 'utf8')); } catch (e) {}
    }
    data.autoReadStatus = enabled;
    fs.writeFileSync(SETTING_FILE, JSON.stringify(data, null, 2), 'utf8');
}


const handler = async (m, extra) => {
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
        if (second === 'status' || second === 'story' || second === 'sw') {
        if (!isOwner) return reply(global.t('owner.only'));
        setAutoReadStatusSetting(isEnable);
        return reply(isEnable ? global.t('toggle.autoread_status_on') : global.t('toggle.autoread_status_off'));
    }
    return await botmodeHandler(m, extra);
  }

  if (sub === 'status' || sub === 'story' || sub === 'sw') {
        if (!isOwner) return reply(global.t('owner.only'));
        setAutoReadStatusSetting(isEnable);
        return reply(isEnable ? global.t('toggle.autoread_status_on') : global.t('toggle.autoread_status_off'));
    }

    // ── FITUR KHUSUS GRUP (Bisa diatur oleh Admin Grup atau Owner) ───────────
    if (m.isGroup && ['welcome', 'leave', 'bye', 'detect', 'antilink', 'link'].includes(sub)) {
        let access;
        try {
            const { resolveGroupAccess } = await import('../../lib/group_utils.js');
            access = await resolveGroupAccess(extra.conn || extra.client, m);
        } catch (_) {}

        if (!access?.isAdmin && !isOwner) {
            return reply(global.t('toggle.group_admin_only'));
        }

        global.db.data.chats = global.db.data.chats || {};
        global.db.data.chats[m.chat] = global.db.data.chats[m.chat] || {};
        const chatData = global.db.data.chats[m.chat];

        if (sub === 'welcome') {
            chatData.welcome = isEnable;
            global.db.scheduleSave();
            return reply(global.t('toggle.welcome', { status: isEnable ? global.t('toggle.on') : global.t('toggle.off') }));
        }
        if (sub === 'leave' || sub === 'bye') {
            chatData.leave = isEnable;
            global.db.scheduleSave();
            return reply(global.t('toggle.leave', { status: isEnable ? global.t('toggle.on') : global.t('toggle.off') }));
        }
        if (sub === 'detect') {
            chatData.detect = isEnable;
            global.db.scheduleSave();
            return reply(global.t('toggle.detect', { status: isEnable ? global.t('toggle.on') : global.t('toggle.off') }));
        }
        if (sub === 'antilink' || sub === 'link') {
            chatData.antiLink = isEnable;
            global.db.scheduleSave();
            return reply(global.t('toggle.antilink', { status: isEnable ? global.t('toggle.on') : global.t('toggle.off') }));
        }
    }

    if (isOwner) {
        await reply(global.t('toggle.unknown_owner'));
    } else {
        await reply(global.t('toggle.unknown_user'));
    }
};

handler.command = ['on', 'off'];
handler.help = ['on <fitur>', 'off <fitur>'];
handler.tags = ['tools'];
handler.limit = false;
handler.desc = 'Nyalakan/matikan fitur (grup, bot, status, autoread, anticall)';
export default handler;
