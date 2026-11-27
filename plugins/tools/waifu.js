import axios from 'axios';
import '../../lib/config.js';

// Fallback runtime register jika proses belum di-restart
if (global.APIs && !global.APIs.waifu) {
    global.APIs.waifu = 'https://api.waifu.best';
}

let tagCache = null;
let lastTagFetch = 0;

async function getAvailableTags() {
    const now = Date.now();
    if (tagCache && now - lastTagFetch < 3600000) {
        return tagCache;
    }
    try {
        const url = global.API('waifu', '/tags');
        const res = await axios.get(url, { timeout: 10000 });
        if (res.data?.items) {
            tagCache = res.data.items;
            lastTagFetch = now;
            return tagCache;
        }
    } catch (e) {
        if (tagCache) return tagCache;
    }
    return [];
}

const handler = async (m, { client, from, reply, text, args, usedPrefix, isOwner }) => {
    const subCmd = (args[0] || '').toLowerCase();

    // 1. Tag List Command
    if (subCmd === 'tags' || subCmd === 'list') {
        const tags = await getAvailableTags();
        if (!tags.length) return reply('❌ Gagal memuat daftar tag dari Waifu API.');

        let txt = `🌸 *DAFTAR TAG WAIFU.BEST*\n\n`;
        for (const t of tags) {
            txt += `• *${t.slug}* (${t.imageCount.toLocaleString('id-ID')} gambar)\n`;
            if (t.description) txt += `  _${t.description}_\n`;
        }
        txt += `\n*Penggunaan:*\n• \`${usedPrefix}waifu <tag>\` (Contoh: \`${usedPrefix}waifu maid\`)\n• \`${usedPrefix}waifu nsfw <tag>\` (Khusus NSFW)\n• \`${usedPrefix}waifu\` (Random SFW)`;
        return reply(txt.trim());
    }

    // 2. NSFW Mode Detection
    let isNsfw = false;
    let targetTag = '';

    if (subCmd === 'nsfw') {
        isNsfw = true;
        targetTag = (args[1] || '').toLowerCase().trim();
    } else {
        targetTag = subCmd.trim();
    }

    // Proteksi NSFW hanya di grup dengan izin atau private chat/owner
    if (isNsfw && m.isGroup && !isOwner) {
        const chatData = global.db?.data?.chats?.[m.chat];
        if (!chatData?.nsfw) {
            return reply('⛔ Konten NSFW dinonaktifkan di grup ini! Hubungi Admin grup atau Owner bot untuk mengaktifkan.');
        }
    }

    const query = {
        PageSize: 1,
        SortBy: 'Random',
        IsNsfw: isNsfw ? 'True' : 'False'
    };

    if (targetTag) {
        query.IncludedTags = targetTag;
    }

    try {
        const url = global.API('waifu', '/images', query);
        const res = await axios.get(url, { timeout: 15000 });

        const items = res.data?.items;
        if (!items || !items.length) {
            return reply(`⚠️ Tidak ditemukan gambar untuk tag \`${targetTag || 'semua'}\` (NSFW: ${isNsfw ? 'Ya' : 'Tidak'}).\nKetik \`${usedPrefix}waifu tags\` untuk melihat daftar tag yang tersedia.`);
        }

        const img = items[0];
        const artist = img.artists?.[0]?.name || 'Tidak diketahui';
        const artistUrl = img.artists?.[0]?.pixiv || img.artists?.[0]?.twitter || img.source || '-';
        const tagNames = (img.tags || []).map(t => `#${t.slug}`).join(' ') || '#waifu';

        const caption = `🌸 *WAIFU.BEST ILLUSTRATION*\n\n` +
            `• *ID:* \`${img.id}\`\n` +
            `• *Artist:* ${artist}\n` +
            `• *Resolusi:* ${img.width}x${img.height} (${img.extension || '.jpg'})\n` +
            `• *NSFW:* ${img.isNsfw ? 'Ya 🔞' : 'Tidak (SFW) ✅'}\n` +
            `• *Tags:* ${tagNames}\n` +
            `• *Sumber:* ${artistUrl}\n\n` +
            `_Ketik \`${usedPrefix}waifu tags\` untuk melihat tag lainnya._`;

        await client.sendMessage(from, {
            image: { url: img.url },
            caption
        }, { quoted: { key: m.key } });

    } catch (err) {
        if (err.response?.status === 404 || err.response?.data?.totalCount === 0) {
            return reply(`⚠️ Tidak ditemukan gambar untuk tag \`${targetTag}\`.`);
        }
        throw err;
    }
};

handler.command = ['waifu', 'waifubest'];
handler.help = ['waifu [tag]', 'waifu nsfw [tag]', 'waifu tags'];
handler.tags = ['anime', 'tools'];
handler.desc = 'Ambil gambar anime/waifu acak dari archive Waifu.best';

export default handler;
