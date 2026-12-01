import axios from 'axios';
import https from 'https';
import '../../lib/config.js';

const httpsAgent = new https.Agent({ family: 4, keepAlive: true });
const clientHttp = axios.create({ httpsAgent, timeout: 15000 });

const waifuKey = () => global.APIKeys?.[global.APIs.waifu] || '';

/** Sematkan apiKey ke URL media agar client WhatsApp bisa mengunduh/render NSFW. */
function withKey(url) {
  const key = waifuKey();
  if (!key || url.includes('apiKey=')) return url;
  return `${url}${url.includes('?') ? '&' : '?'}apiKey=${encodeURIComponent(key)}`;
}

const CACHE_TTL = 3600000;
let filterCache = null;
let lastFilterFetch = 0;

/** Daftar opsi saringan (category/medium/work/characters) sebagai "tag". */
async function getFilterOptions() {
  const now = Date.now();
  if (filterCache && now - lastFilterFetch < CACHE_TTL) return filterCache;
  try {
    const url = global.API('waifu', '/api/open/image/filter-options');
    const res = await clientHttp.get(url, { timeout: 10000 });
    const data = res.data?.data;
    if (data) {
      filterCache = data;
      lastFilterFetch = now;
      return data;
    }
  } catch {
    if (filterCache) return filterCache;
  }
  return null;
}

const handler = async (m, { client, from, reply, text, args, usedPrefix, isOwner, tu }) => {
  const subCmd = (args[0] || '').toLowerCase();

  // ── 1. Daftar tag / opsi saringan ──
  if (subCmd === 'tags' || subCmd === 'list') {
    const opts = await getFilterOptions();
    if (!opts) throw new Error(tu('waifu.tag_fetch_fail'));

    let txt = tu('waifu.tag_list_header') + '\n\n';
    const sections = [];
    if (opts.category?.length) {
      sections.push({
        judul: tu('waifu.section_category'),
        items: opts.category
          .filter((x) => (x.count || 0) > 0)
          .map((x) => `${x.value} (${(x.count || 0).toLocaleString('id-ID')})`)
      });
    }
    if (opts.medium?.length) {
      sections.push({
        judul: tu('waifu.section_medium'),
        items: opts.medium
          .filter((x) => (x.count || 0) > 0)
          .map((x) => `${x.value} (${(x.count || 0).toLocaleString('id-ID')})`)
      });
    }
    if (opts.work?.length) {
      sections.push({
        judul: tu('waifu.section_work'),
        items: opts.work
          .filter((x) => (x.count || 0) > 0)
          .map((x) => `${x.value} (${(x.count || 0).toLocaleString('id-ID')})`)
      });
    }
    if (opts.characters?.length) {
      sections.push({
        judul: tu('waifu.section_characters'),
        items: opts.characters
          .filter((x) => (x.count || 0) > 0)
          .map((x) => `${x.value} (${(x.count || 0).toLocaleString('id-ID')})`)
      });
    }

    for (const s of sections) {
      txt += `*${s.judul}*\n${s.items.map((v) => `• ${v}`).join('\n')}\n\n`;
    }
    txt += tu('waifu.usage', { prefix: usedPrefix });
    return reply(txt.trim());
  }

  // ── 2. Statistik galeri ──
  if (subCmd === 'stats') {
    try {
      const url = global.API('waifu', '/api/open/image/stats');
      const res = await clientHttp.get(url, { timeout: 15000 });
      const data = res.data?.data || {};
      return reply(
        tu('waifu.stats', {
          totalImages: (data.totalImages || 0).toLocaleString('id-ID'),
          totalTags: (data.totalTags || 0).toLocaleString('id-ID'),
          totalRequests: (data.totalRequests || 0).toLocaleString('id-ID'),
          totalUsers: (data.totalUsers || 0).toLocaleString('id-ID')
        })
      );
    } catch {
      return reply(tu('waifu.stats_fail'));
    }
  }

  // ── 3. Feed terbaru (Atom) ──
  if (subCmd === 'feed') {
    const limit = Number(args[1]) || 5;
    let xml = '';
    try {
      const url = global.API('waifu', '/api/open/image/feed', {
        limit: Math.min(Math.max(limit, 1), 20)
      });
      const res = await clientHttp.get(url, { timeout: 20000, responseType: 'text' });
      xml = res.data || '';
    } catch {
      return reply(tu('waifu.feed_fail'));
    }
    const entries = xml.match(/<entry[\s\S]*?<\/entry>/g) || [];
    let txt = tu('waifu.feed_header', { n: entries.length }) + '\n\n';
    for (const e of entries) {
      const title = (e.match(/<title>([\s\S]*?)<\/title>/) || [, '-'])[1].trim();
      const img = (e.match(/<link[^>]*rel="enclosure"[^>]*href="([^"]+)"/) || [, ''])[1];
      const w = (e.match(/width="(\d+)"/) || [, ''])[1];
      const h = (e.match(/height="(\d+)"/) || [, ''])[1];
      const cat = [...e.matchAll(/<category term="([^"]+)"/g)]
        .map((x) => x[1])
        .slice(0, 3)
        .join(', ');
      txt += `• ${title}\n  ${w}x${h} ${cat ? '| ' + cat : ''}\n  ${img}\n\n`;
    }
    return reply(txt.trim());
  }

  // ── 4. Mode NSFW & target tag ──
  let isNsfw = false;
  let targetTag = '';

  if (subCmd === 'nsfw') {
    isNsfw = true;
    targetTag = args.slice(1).join(' ').trim();
  } else {
    targetTag = text.trim();
  }

  // Proteksi NSFW hanya di grup dengan izin atau private chat/owner
  if (isNsfw && m.isGroup && !isOwner) {
    const chatData = global.db?.data?.chats?.[m.chat];
    if (!chatData?.nsfw) {
      return reply(tu('waifu.nsfw_disabled'));
    }
  }

  const query = { device: 'all' };

  if (targetTag) {
    const opts = await getFilterOptions();
    const tagLower = targetTag.toLowerCase();
    const findVal = (list = []) =>
      list.find(
        (x) =>
          (x.value || '').toLowerCase() === tagLower || (x.label || '').toLowerCase() === tagLower
      )?.value;

    const mediumMatch = opts ? findVal(opts.medium) : null;
    const charMatch = opts ? findVal(opts.characters) : null;
    const catMatch = opts ? findVal(opts.category) : null;
    const workMatch = opts ? findVal(opts.work) : null;

    if (mediumMatch) {
      query.medium = mediumMatch;
    } else if (charMatch) {
      query.characters = charMatch;
    } else if (catMatch) {
      query.category = catMatch;
    } else if (workMatch) {
      query.work = workMatch;
    } else {
      query.work = targetTag;
    }
  } else {
    query.category = 'dm';
  }

  const path = isNsfw ? '/api/open/image/random-info/nsfw' : '/api/open/image/random-info';

  try {
    const url = global.API('waifu', path, query, 'apiKey');
    const res = await clientHttp.get(url, { timeout: 15000 });

    const data = res.data?.data;
    if (!data || !data.success || !data.imgurl) {
      return reply(
        tu('waifu.not_found', {
          tag: targetTag || tu('waifu.all_tags'),
          nsfw: isNsfw ? tu('waifu.nsfw_yes') : tu('waifu.nsfw_no'),
          prefix: usedPrefix
        })
      );
    }

    const ext =
      (data.contentType && data.contentType.split('/')[1]) ||
      data.imgurl.match(/\.([a-zA-Z0-9]+)(?:\?|$)/)?.[1] ||
      'jpg';
    const artist = data.contributorDisplayName || data.work || tu('waifu.unknown_artist');
    const tagNames =
      [data.category, data.medium, data.work, ...(data.characters || [])]
        .filter(Boolean)
        .map((v) => `#${String(v).replace(/\s+/g, '_')}`)
        .join(' ') || '#waifu';

    const idMatch =
      data.publicSlug ||
      data.imgurl.match(/\/([a-f0-9]{32})(?:\.[a-zA-Z0-9]+)?(?:\?|$)/)?.[1] ||
      '-';
    const isActuallyNsfw = Boolean(isNsfw || data.nsfw || data.imgurl.includes('/view/nsfw/'));

    // Sematkan apiKey ke URL sumber bila NSFW agar tautan di caption bisa dibuka.
    const sourceUrl = isActuallyNsfw ? withKey(data.imgurl) : data.imgurl;

    const caption = tu('waifu.caption', {
      id: idMatch,
      artist,
      width: data.width,
      height: data.height,
      ext: `.${ext}`,
      nsfw: isActuallyNsfw ? tu('waifu.nsfw_yes') : tu('waifu.nsfw_no'),
      tags: tagNames,
      source: sourceUrl,
      prefix: usedPrefix
    });

    // Unduh buffer via IPv4-forced client agar aman dari AggregateError IPv6 drop
    const downloadUrl = isActuallyNsfw ? withKey(data.imgurl) : data.imgurl;
    const imgRes = await clientHttp.get(downloadUrl, {
      responseType: 'arraybuffer',
      timeout: 20000
    });
    const imageBuffer = Buffer.from(imgRes.data);

    await client.sendMessage(
      from,
      {
        image: imageBuffer,
        caption
      },
      { quoted: { key: m.key } }
    );
  } catch (err) {
    const status = err.response?.status;
    if (isNsfw && status === 401) {
      return reply(tu('waifu.nsfw_requires_key'));
    }
    if (status === 404 || err.response?.data?.code === '404') {
      return reply(tu('waifu.not_found_simple', { tag: targetTag || tu('waifu.all_tags') }));
    }
    throw err;
  }
};

handler.command = ['waifu', 'waifubest'];
handler.help = [
  'waifu',
  'waifu [tag]',
  'waifu nsfw [tag]',
  'waifu tags',
  'waifu stats',
  'waifu feed [n]'
];
handler.tags = ['internet'];
handler.desc = 'Ambil gambar anime/waifu acak dari waifu.imnb.cn (Items open API)';

export default handler;
