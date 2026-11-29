import { resolveGroupAccess } from '../../lib/group_utils.js';

const handler = async (m, { client, reply }) => {
    if (!m.isGroup) {
        return reply(global.t('error.group_only'));
    }

    const access = await resolveGroupAccess(client, m);
    if (!access.isAdmin && !m.isOwner) {
        return reply(global.t('error.admin_only'));
    }

    await reply(global.t('group.leave_bye'));
    await client.group.leaveGroup([m.chat]);
};

handler.help = ['leave'];
handler.tags = ['group'];
handler.command = ['leave', 'keluar'];
handler.desc = 'Perintahkan bot keluar dari grup (Admin/Owner only)';
handler.group = true;
handler.admin = true;

export default handler;
