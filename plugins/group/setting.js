import { resolveGroupAccess, invalidateGroupCache } from '../../lib/group_utils.js';

const handler = async (m, { client, command, reply }) => {
    if (!m.isGroup) {
        return reply(global.t('error.group_only'));
    }

    const access = await resolveGroupAccess(client, m);
    if (!access.isAdmin && !m.isOwner) {
        return reply(global.t('error.admin_only'));
    }
    if (!access.isBotAdmin && !m.isOwner) {
        return reply(global.t('error.bot_not_admin'));
    }

    const cmd = (command || '').toLowerCase();

    try {
        switch (cmd) {
            case 'close':
            case 'tutup': {
                await client.group.setSetting(m.chat, 'announcement', true);
                invalidateGroupCache(m.chat);
                return reply(global.t('group.setting_close'));
            }

            case 'open':
            case 'buka': {
                await client.group.setSetting(m.chat, 'announcement', false);
                invalidateGroupCache(m.chat);
                return reply(global.t('group.setting_open'));
            }

            case 'lock':
            case 'kunci': {
                await client.group.setSetting(m.chat, 'restrict', true);
                invalidateGroupCache(m.chat);
                return reply(global.t('group.setting_lock'));
            }

            case 'unlock':
            case 'bukakunci': {
                await client.group.setSetting(m.chat, 'restrict', false);
                invalidateGroupCache(m.chat);
                return reply(global.t('group.setting_unlock'));
            }
        }
    } catch (e) {
        console.error('[Group Setting Error]', e);
        throw e;
    }
};

handler.help = ['open', 'close', 'lock', 'unlock'];
handler.tags = ['group'];
handler.command = ['close', 'tutup', 'open', 'buka', 'lock', 'kunci', 'unlock', 'bukakunci'];
handler.desc = 'Buka/tutup chat grup dan kunci/buka edit info grup';
handler.group = true;
handler.admin = true;

export default handler;
