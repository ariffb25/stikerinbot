import { resolveGroupAccess, numFromJid, normalizePhone } from '../../lib/group_utils.js';

const handler = async (m, { client, args, command, reply, isOwner }) => {
    if (!m.isGroup) {
        return reply(global.t('error.group_only'));
    }

    const access = await resolveGroupAccess(client, m);
    if (!access.isAdmin && !isOwner) {
        return reply(global.t('approval.admin_only'));
    }
    if (!access.isBotAdmin) {
        return reply(global.t('error.bot_not_admin'));
    }

    const cmd = (command || '').toLowerCase();
    const sub = (args[0] || '').toLowerCase();

    try {
        // Ambil daftar antrean permintaan bergabung
        const requests = await client.group.queryMembershipApprovalRequests(m.chat);

        if (cmd === 'listreq' || cmd === 'listjoin' || cmd === 'reqlist') {
            if (!requests || requests.length === 0) {
                return reply(global.t('approval.empty_list'));
            }

            let textOut = global.t('approval.list_header', { n: requests.length }) + '\n\n';
            for (let i = 0; i < requests.length; i++) {
                const req = requests[i];
                const rawJid = req.jid || '';
                const phone = req.requestorPhone || numFromJid(rawJid);
                const reqTime = req.requestTime ? new Date(req.requestTime * 1000).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' }) : '-';
                textOut += global.t('approval.list_row', { i: i + 1, phone, time: reqTime }) + '\n\n';
            }
            textOut += global.t('approval.list_footer');
            return reply(textOut.trim());
        }

        if (cmd === 'acc' || cmd === 'approve' || cmd === 'terima') {
            if (!requests || requests.length === 0) {
                return reply(global.t('approval.empty_approve'));
            }

            if (!sub) {
                return reply(global.t('approval.no_target'));
            }

            if (sub === 'all' || sub === 'semua') {
                const targetJids = requests.map(r => r.jid).filter(Boolean);
                await client.group.approveMembershipRequests(m.chat, targetJids);
                return reply(global.t('approval.approve_all', { n: targetJids.length }));
            }

            // Normalisasi nomor target
            const targetPhone = normalizePhone(sub);
            const found = requests.find(r => {
                const p = r.requestorPhone || numFromJid(r.jid);
                return p === targetPhone || r.jid.startsWith(targetPhone);
            });

            if (!found) {
                return reply(global.t('approval.not_found', { phone: targetPhone }));
            }

            await client.group.approveMembershipRequests(m.chat, [found.jid]);
            return reply(global.t('approval.approve_one', { phone: targetPhone }));
        }

        if (cmd === 'reject' || cmd === 'tolak') {
            if (!requests || requests.length === 0) {
                return reply(global.t('approval.empty_reject'));
            }

            if (!sub) {
                return reply(global.t('approval.no_target_reject'));
            }

            if (sub === 'all' || sub === 'semua') {
                const targetJids = requests.map(r => r.jid).filter(Boolean);
                await client.group.rejectMembershipRequests(m.chat, targetJids);
                return reply(global.t('approval.reject_all', { n: targetJids.length }));
            }

            const targetPhone = normalizePhone(sub);
            const found = requests.find(r => {
                const p = r.requestorPhone || numFromJid(r.jid);
                return p === targetPhone || r.jid.startsWith(targetPhone);
            });

            if (!found) {
                return reply(global.t('approval.not_found', { phone: targetPhone }));
            }

            await client.group.rejectMembershipRequests(m.chat, [found.jid]);
            return reply(global.t('approval.reject_one', { phone: targetPhone }));
        }
    } catch (err) {
        console.error('[Group Approval Error]', err);
        throw err;
    }
};

handler.help = ['listreq', 'acc <nomor/all>', 'reject <nomor/all>'];
handler.tags = ['group'];
handler.command = ['listreq', 'listjoin', 'reqlist', 'acc', 'approve', 'terima', 'reject', 'tolak'];
handler.desc = 'Kelola permintaan masuk grup WhatsApp (Persetujuan Admin)';
handler.group = true;
handler.admin = true;

export default handler;
