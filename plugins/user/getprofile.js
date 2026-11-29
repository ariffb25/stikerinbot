import { resolveTarget, numFromJid } from '../../lib/group_utils.js';

const handler = async (m, { client, text, command, reply }) => {
    const cmd = (command || '').toLowerCase();

    // 1. Tentukan JID target (bisa dari mention, reply, teks nomor, atau diri sendiri)
    let targetJid = resolveTarget(m, text);
    if (!targetJid) {
        if (text) {
            const clean = text.replace(/[^0-9]/g, '');
            if (clean.length >= 9) {
                targetJid = `${clean}@s.whatsapp.net`;
            }
        }
    }

    if (!targetJid) {
        // Jika tidak ada mention/reply/nomor, default ke pengirim pesan
        targetJid = m.sender;
    }

    const cleanPhone = numFromJid(targetJid);

    try {
        if (cmd === 'getpp' || cmd === 'pp') {
            await reply(global.t('getprofile.fetching_pp'));
            let ppResult = null;
            try {
                ppResult = await client.profile.getProfilePicture(targetJid, 'image');
            } catch (_) {}

            if (!ppResult || !ppResult.url) {
                return reply(global.t('getprofile.no_pp', { phone: cleanPhone }));
            }

            // Kirim gambar langsung via URL foto profil WhatsApp
            return await client.sendMessage(m.chat, {
                image: { url: ppResult.url },
                caption: global.t('getprofile.pp_caption', { phone: cleanPhone })
            }, { quoted: { key: m.key } });
        }

        if (cmd === 'getbio' || cmd === 'bio' || cmd === 'about') {
            let bioText = null;
            try {
                const res = await client.profile.getStatus(targetJid);
                bioText = res?.status;
            } catch (_) {}

            if (!bioText) {
                try {
                    bioText = await client.profile.getAboutStatus(targetJid);
                } catch (_) {}
            }

            if (!bioText) {
                return reply(global.t('getprofile.no_bio', { phone: cleanPhone }));
            }

            return reply(global.t('getprofile.bio_result', { phone: cleanPhone, bio: bioText }));
        }
    } catch (err) {
        console.error('[Inspect Profile Error]', err);
        throw err;
    }
};

handler.help = ['getpp [@user/reply]', 'getbio [@user/reply]'];
handler.tags = ['tools'];
handler.command = ['getpp', 'pp', 'getbio', 'bio', 'about'];
handler.desc = 'Ambil foto profil HD dan teks bio asli WhatsApp pengguna';

export default handler;
