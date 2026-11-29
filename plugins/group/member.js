import {
    resolveGroupAccess,
    findParticipantByJid,
    resolveTarget,
    numFromJid,
    invalidateGroupCache
} from '../../lib/group_utils.js';

const handler = async (m, { client, args, command, reply }) => {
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
    const targetJid = resolveTarget(m, args[0]);
    const targetPart = targetJid ? findParticipantByJid(access.meta, targetJid) : null;
    const targetAddr = targetPart?.jid || targetPart?.id || targetJid;
    const targetNum = targetJid ? numFromJid(targetJid) : '';

    try {
        switch (cmd) {
            case 'add':
            case 'tambah': {
                const target = targetJid || (args[0] ? resolveTarget(m, args[0]) : '');
                const n = target ? numFromJid(target) : '';
                if (!target || !n || n.length < 8) {
                    return reply(global.t('member.add_invalid'));
                }

                if (findParticipantByJid(access.meta, target)) {
                    return reply(global.t('member.add_already_in', { n }));
                }

                const results = await client.group.addParticipants(m.chat, [target]);

                const res = Array.isArray(results) && results.length > 0 ? results[0] : null;
                const statusCode = res ? Number(res.code || (res.status === 'ok' ? 200 : 400)) : 200;

                if (statusCode === 200 || res?.status === 'ok') {
                    invalidateGroupCache(m.chat);
                    return reply(global.t('member.add_success', { n }));
                }

                if (statusCode === 403) {
                    let inviteLink = '';
                    try {
                        const code = await client.group.queryInviteCode(m.chat);
                        const codeStr = typeof code === 'string' ? code : (code?.code || '');
                        if (codeStr) inviteLink = `https://chat.whatsapp.com/${codeStr}`;
                    } catch (_) {}

                    const groupName = access.meta?.subject || global.t('common.group_default');
                    let sentPrivate = false;

                    if (inviteLink) {
                        try {
                            await client.sendMessage(target, {
                                text: global.t('member.invite_dm', { group: groupName, link: inviteLink })
                            });
                            sentPrivate = true;
                        } catch (_) {}
                    }

                    if (sentPrivate) {
                        return reply(global.t('member.add_privacy_sent', { n }));
                    } else if (inviteLink) {
                        return reply(global.t('member.add_privacy_link', { n, link: inviteLink }));
                    } else {
                        return reply(global.t('member.add_privacy_nolink', { n }));
                    }
                }

                if (statusCode === 408) {
                    return reply(global.t('member.add_recently_left', { n }));
                }

                if (statusCode === 409) {
                    return reply(global.t('member.add_already_in', { n }));
                }

                if (statusCode === 401) {
                    return reply(global.t('member.add_blocked', { n }));
                }

                if (statusCode === 400) {
                    return reply(global.t('member.add_invalid_number', { n }));
                }

                throw new Error(global.t('member.err_add_failed', { n, code: statusCode }));
            }

            case 'kick':
            case 'tendang': {
                if (!targetAddr) return reply(global.t('member.kick_no_target'));
                if (targetPart && (targetPart.isAdmin || targetPart.isSuperAdmin)) {
                    return reply(global.t('member.kick_is_admin'));
                }
                const res = await client.group.removeParticipants(m.chat, [targetAddr]);
                const result = Array.isArray(res) && res.length > 0 ? res[0] : null;
                if (result && result.status !== 'ok' && result.code !== 200) {
                    throw new Error(global.t('member.err_kick_failed', { n: targetNum, code: result.code || result.status }));
                }
                invalidateGroupCache(m.chat);
                return reply(global.t('member.kick_success', { n: targetNum }));
            }

            case 'promote':
            case 'naik': {
                if (!targetAddr) return reply(global.t('member.promote_no_target'));
                if (targetPart && (targetPart.isAdmin || targetPart.isSuperAdmin)) {
                    return reply(global.t('member.promote_already'));
                }
                const res = await client.group.promoteParticipants(m.chat, [targetAddr]);
                const result = Array.isArray(res) && res.length > 0 ? res[0] : null;
                if (result && result.status !== 'ok' && result.code !== 200) {
                    throw new Error(global.t('member.err_promote_failed', { n: targetNum, code: result.code || result.status }));
                }
                invalidateGroupCache(m.chat);
                return reply(global.t('member.promote_success', { n: targetNum }));
            }

            case 'demote':
            case 'turun': {
                if (!targetAddr) return reply(global.t('member.demote_no_target'));
                if (targetPart && !(targetPart.isAdmin || targetPart.isSuperAdmin)) {
                    return reply(global.t('member.demote_not_admin'));
                }
                const res = await client.group.demoteParticipants(m.chat, [targetAddr]);
                const result = Array.isArray(res) && res.length > 0 ? res[0] : null;
                if (result && result.status !== 'ok' && result.code !== 200) {
                    throw new Error(global.t('member.err_demote_failed', { n: targetNum, code: result.code || result.status }));
                }
                invalidateGroupCache(m.chat);
                return reply(global.t('member.demote_success', { n: targetNum }));
            }
        }
    } catch (e) {
        console.error('[Group Member Error]', e);
        throw e;
    }
};

handler.help = ['add <nomor>', 'kick @user', 'promote @user', 'demote @user'];
handler.tags = ['group'];
handler.command = ['add', 'tambah', 'kick', 'tendang', 'promote', 'naik', 'demote', 'turun'];
handler.desc = 'Manajemen anggota grup (tambah, keluarkan, angkat/turunkan admin)';
handler.group = true;
handler.admin = true;

export default handler;
