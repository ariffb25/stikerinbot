const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const handler = async (m, { client, text, isOwner, reply, tu }) => {
    if (!isOwner) return reply(tu('owner.only'));

    const bcText = text.trim();
    if (!bcText && !m.quoted) {
        return reply(tu('bcg.usage'));
    }

    // Ambil daftar grup yang diikuti bot
    let groupList = [];

    // 1. Ambil dari Zapo Group Coordinator
    try {
        if (client.group?.queryAllGroups) {
            const allGroups = await client.group.queryAllGroups();
            if (Array.isArray(allGroups)) {
                groupList = allGroups.map(g => g.jid || g.id).filter(Boolean);
            }
        }
    } catch (e) {
        console.error('[BCG queryAllGroups error]', e.message);
    }

    // 2. Fallback: Ambil dari global.db.data.chats
    if (groupList.length === 0 && global.db?.data?.chats) {
        groupList = Object.keys(global.db.data.chats).filter(jid => jid.endsWith('@g.us'));
    }

    // Filter grup yang ada di blacklist BCG
    const bcgBlacklist = Array.isArray(global.db?.data?.settings?.bcgBlacklist) ? global.db.data.settings.bcgBlacklist : [];
    groupList = groupList.filter(jid => !bcgBlacklist.includes(jid));

    if (groupList.length === 0) {
        return reply(tu('bcg.no_groups'));
    }

    const header = tu('bcg.header') + '\n\n';
    let success = 0;
    let failed = 0;

    // Handle jika reply media (gambar/stiker/video/dokumen)
    const q = m.quoted || null;
    const qType = q ? (q.mtype || Object.keys(q.msg || {}).find((k) => k.endsWith('Message')) || '') : '';
    // Unduh sekali, bukan sekali per grup
    const qMedia = ['imageMessage', 'videoMessage', 'stickerMessage'].includes(qType)
        ? await q.download().catch(() => null)
        : null;

    for (const groupJid of groupList) {
        try {
            if (qMedia && qType === 'imageMessage') {
                await client.sendMessage(groupJid, {
                    image: qMedia,
                    caption: header + (bcText || q.text || '')
                });
            } else if (qMedia && qType === 'videoMessage') {
                await client.sendMessage(groupJid, {
                    video: qMedia,
                    caption: header + (bcText || q.text || '')
                });
            } else if (qMedia && qType === 'stickerMessage') {
                await client.sendMessage(groupJid, { sticker: qMedia });
                if (bcText) {
                    await client.sendMessage(groupJid, { text: header + bcText });
                }
            } else {
                await client.sendMessage(groupJid, { text: header + (bcText || q?.text || '') });
            }

            success++;
            await delay(5000); // Jeda 5 detik antar grup untuk mencegah banned/rate limit
        } catch (err) {
            console.error(`[BCG Error Group: ${groupJid}]`, err.message);
            failed++;
        }
    }

    await reply(tu('bcg.result', { total: groupList.length, success, failed }));
};

handler.command = ['bcg', 'broadcastgroup', 'bcgroup', 'bcgc'];
handler.help = ['bcg <teks>'];
handler.tags = ['owner'];
handler.desc = 'Mengirimkan pesan siaran / broadcast ke seluruh grup yang diikuti bot';
handler.owner = true;
export default handler;
