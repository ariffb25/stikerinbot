import axios from 'axios';
import '../../lib/config.js';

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
        if (!tags.length) throw new Error(global.t('waifu.tag_fetch_fail'));

        let txt = global.t('waifu.tag_list_header') + '\n\n';
        for (const t of tags) {
            txt += global.t('waifu.tag_row', { slug: t.slug, count: t.imageCount.toLocaleString('id-ID') }) + '\n';
            if (t.description) txt += `  _${t.description}_\n`;
        }
        txt += `\n` + global.t('waifu.usage', { prefix: usedPrefix });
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
            return reply(global.t('waifu.nsfw_disabled'));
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
            return reply(global.t('waifu.not_found', { tag: targetTag || 'semua', nsfw: isNsfw ? 'Ya' : 'Tidak', prefix: usedPrefix }));
        }

        const img = items[0];
        const artist = img.artists?.[0]?.name || global.t('waifu.unknown_artist');
        const artistUrl = img.artists?.[0]?.pixiv || img.artists?.[0]?.twitter || img.source || '-';
        const tagNames = (img.tags || []).map(t => `#${t.slug}`).join(' ') || '#waifu';

        const caption = global.t('waifu.caption', {
            id: img.id,
            artist,
            width: img.width,
            height: img.height,
            ext: img.extension || '.jpg',
            nsfw: img.isNsfw ? global.t('waifu.nsfw_yes') : global.t('waifu.nsfw_no'),
            tags: tagNames,
            source: artistUrl,
            prefix: usedPrefix,
        });

        await client.sendMessage(from, {
            image: { url: img.url },
            caption
        }, { quoted: { key: m.key } });

    } catch (err) {
        if (err.response?.status === 404 || err.response?.data?.totalCount === 0) {
            return reply(global.t('waifu.not_found_simple', { tag: targetTag }));
        }
        throw err;
    }
};

handler.command = ['waifu', 'waifubest'];
handler.help = ['waifu [tag]', 'waifu nsfw [tag]', 'waifu tags'];
handler.tags = ['anime', 'tools'];
handler.desc = 'Ambil gambar anime/waifu acak dari archive Waifu.best';

export default handler;
