import { resolveGroupAccess, numFromJid, invalidateGroupCache } from '../../lib/group_utils.js';

const handler = async (m, { client, text, args, command, reply }) => {
    if (!m.isGroup) {
        return reply(global.t('error.group_only'));
    }

    const cmd = (command || '').toLowerCase();

    // ── groupinfo bisa diakses semua anggota ─────────────────────────────────
    if (cmd === 'groupinfo' || cmd === 'infogc' || cmd === 'gcinfo') {
        const access = await resolveGroupAccess(client, m);
        const { meta } = access;
        const admins = (meta.participants || []).filter(p => p.isAdmin || p.isSuperAdmin || p.admin === 'admin' || p.admin === 'superadmin');
        const info =
            `${global.t('groupinfo.header')}\n\n` +
            `${global.t('groupinfo.name', { name: meta.subject || '-' })}\n` +
            `${global.t('groupinfo.id', { id: m.chat })}\n` +
            `${global.t('groupinfo.members', { count: (meta.participants || []).length })}\n` +
            `${global.t('groupinfo.admins', { count: admins.length })}\n` +
            `${global.t('groupinfo.owner', { owner: meta.owner ? '+' + numFromJid(meta.owner) : '-' })}\n` +
            `${global.t('groupinfo.restrict', { mode: meta.announce ? global.t('groupinfo.restrict_admin') : global.t('groupinfo.restrict_all') })}\n` +
            `${global.t('groupinfo.desc', { desc: meta.desc ? String(meta.desc).slice(0, 500) : global.t('groupinfo.desc_empty') })}`;
        return reply(info);
    }

    // ── Selebihnya wajib Admin grup / Owner ─────────────────────────────────
    const access = await resolveGroupAccess(client, m);
    if (!access.isAdmin && !m.isOwner) {
        return reply(global.t('error.admin_only'));
    }
    if (!access.isBotAdmin && !m.isOwner) {
        return reply(global.t('error.bot_not_admin'));
    }

    try {
        switch (cmd) {
            case 'setname':
            case 'setsubject': {
                if (!text) return reply(global.t('groupinfo.setname_no_text'));
                if (text.length > 100) return reply(global.t('groupinfo.setname_too_long'));
                await client.group.setSubject(m.chat, text.trim());
                invalidateGroupCache(m.chat);
                return reply(global.t('groupinfo.setname_success', { name: text.trim() }));
            }

            case 'setdesc':
            case 'setdesk': {
                if (!text) return reply(global.t('groupinfo.setdesc_no_text'));
                if (text.length > 2048) return reply(global.t('groupinfo.setdesc_too_long'));
                await client.group.setDescription(m.chat, text.trim());
                invalidateGroupCache(m.chat);
                return reply(global.t('groupinfo.setdesc_success'));
            }

            case 'revoke':
            case 'resetlink': {
                const code = await client.group.revokeInvite(m.chat);
                const codeStr = typeof code === 'string' ? code : (code?.code || '');
                return reply(global.t('groupinfo.revoke_success', { code: codeStr }));
            }

            case 'ephemeral':
            case 'pesansementara': {
                const opt = (args[0] || '').toLowerCase();
                let sec = 0;
                let descStr = '';

                if (opt === '24h' || opt === '1d' || opt === '24jam') {
                    sec = 86400;
                    descStr = global.t('groupinfo.dur_24h');
                } else if (opt === '7d' || opt === '7hari') {
                    sec = 604800;
                    descStr = global.t('groupinfo.dur_7d');
                } else if (opt === '90d' || opt === '90hari') {
                    sec = 7776000;
                    descStr = global.t('groupinfo.dur_90d');
                } else if (opt === 'off' || opt === 'mati' || opt === '0') {
                    sec = 0;
                    descStr = global.t('groupinfo.dur_off');
                } else {
                    return reply(global.t('groupinfo.ephemeral_usage'));
                }

                await client.group.setEphemeralDuration(m.chat, sec);
                invalidateGroupCache(m.chat);
                return reply(global.t('groupinfo.ephemeral_success', { duration: descStr }));
            }
        }
    } catch (e) {
        console.error('[Group Info Error]', e);
        throw e;
    }
};

handler.help = ['groupinfo', 'setname <teks>', 'setdesc <teks>', 'revoke', 'ephemeral <durasi>'];
handler.tags = ['group'];
handler.command = [
    'groupinfo', 'infogc', 'gcinfo',
    'setname', 'setsubject',
    'setdesc', 'setdesk',
    'revoke', 'resetlink',
    'ephemeral', 'pesansementara'
];
handler.desc = 'Informasi grup dan pengaturan nama, deskripsi, link invite, pesan sementara';
handler.group = true;

export default handler;
