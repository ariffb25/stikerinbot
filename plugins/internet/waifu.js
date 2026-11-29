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

const handler = async (m, { client, from, reply, text, args, usedPrefix, isOwner, tu }) => {
    const subCmd = (args[0] || '').toLowerCase();

    // 1. Tag List Command
    if (subCmd === 'tags' || subCmd === 'list') {
        const tags = await getAvailableTags();
        if (!tags.length) throw new Error(tu('waifu.tag_fetch_fail'));

        let txt = tu('waifu.tag_list_header') + '\n\n';
        for (const t of tags) {
            txt += tu('waifu.tag_row', { slug: t.slug, count: t.imageCount.toLocaleString('id-ID') }) + '\n';
            if (t.description) txt += `  _${t.description}_\n`;
        }
        txt += `\n` + tu('waifu.usage', { prefix: usedPrefix });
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
            return reply(tu('waifu.nsfw_disabled'));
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
            return reply(tu('waifu.not_found', { tag: targetTag || 'semua', nsfw: isNsfw ? 'Ya' : 'Tidak', prefix: usedPrefix }));
        }

        const img = items[0];
        const artist = img.artists?.[0]?.name || tu('waifu.unknown_artist');
        const artistUrl = img.artists?.[0]?.pixiv || img.artists?.[0]?.twitter || img.source || '-';
        const tagNames = (img.tags || []).map(t => `#${t.slug}`).join(' ') || '#waifu';

        const caption = tu('waifu.caption', {
            id: img.id,
            artist,
            width: img.width,
            height: img.height,
            ext: img.extension || '.jpg',
            nsfw: img.isNsfw ? tu('waifu.nsfw_yes') : tu('waifu.nsfw_no'),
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
            return reply(tu('waifu.not_found_simple', { tag: targetTag }));
        }
        throw err;
    }
};

handler.command = ['waifu', 'waifubest'];
handler.help = ['waifu [tag]', 'waifu nsfw [tag]', 'waifu tags'];
handler.tags = ['anime', 'tools'];
handler.desc = 'Ambil gambar anime/waifu acak dari archive Waifu.best';

export default handler;
