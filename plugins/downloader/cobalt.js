// plugins/downloader/cobalt.js — Unduh media via Cobalt API (self-hosted + fallback publik)
import { requestApi } from '../../lib/api_client.js';

const AUDIO_EXT = /\.(mp3|m4a|aac|ogg|opus|wav|flac)$/i;
const IMAGE_EXT = /\.(jpe?g|png|webp|bmp)$/i;
const GIF_EXT = /\.gif$/i;

// Urutan provider: publik dulu, lalu self-hosted sebagai fallback. Dipisah agar mudah ditest.
export const COBALT_PROVIDERS = ['cobaltPublic', 'cobalt'];

/**
 * Coba tiap provider berurutan. Sukses bila tidak throw DAN status bukan 'error'.
 * @returns {{ data: object, provider: string }}
 */
export async function resolveCobaltData(requestFn, payload, timeout = 60000) {
    const opts = {
        method: 'POST',
        timeout,
        headers: { Accept: 'application/json' },
        data: payload
    };

    let lastErr;
    for (const name of COBALT_PROVIDERS) {
        try {
            const data = await requestFn(name, '/', {}, opts);
            if (data && data.status !== 'error') return { data, provider: name };
            lastErr = new Error(data?.error?.code || data?.error?.message || 'error');
        } catch (err) {
            lastErr = err;
        }
    }
    throw lastErr || new Error('Semua provider Cobalt gagal.');
}

const handler = async (m, { client, from, text, usedPrefix, command, reply }) => {
    let input = (text || '').trim();
    if (!input && m.quoted) input = (m.quoted.text || m.quoted.caption || '').trim();

    const link = input.match(/https?:\/\/\S+/)?.[0];
    if (!link) {
        return reply(global.t('downloader.cobalt_no_link', { prefix: usedPrefix || '.', cmd: command }));
    }

    const wantAudio = /\b(audio|mp3|lagu|musik|sound)\b/i.test(input.replace(link, ''));
    const quoted = { key: m.key };

    let data;
    ({ data } = await resolveCobaltData(requestApi, {
        url: link,
        downloadMode: wantAudio ? 'audio' : 'auto',
        audioFormat: 'mp3',
        videoQuality: '1080',
        filenameStyle: 'basic',
        youtubeVideoCodec: 'h264'
    }));

    if (data?.status === 'error') {
        const svc = data.error?.context?.service;
        throw new Error(global.t('downloader.cobalt_api_error', { code: data.error?.code || 'error', svc: svc ? ' (' + svc + ')' : '' }));
    }

    if (data?.status === 'redirect' || data?.status === 'tunnel') {
        if (!data.url) throw new Error(global.t('downloader.cobalt_no_url'));
        await sendMedia(client, from, data.url, data.filename, quoted);
        return;
    }

    if (data?.status === 'picker') {
        const items = (data.picker || []).slice(0, 10); // ponytail: cap 10 item; naikkan kalau carousel panjang
        for (const item of items) {
            const type = item.type === 'photo' ? 'image' : 'video';
            await client.sendMessage(from, { [type]: { url: item.url } }, { quoted }).catch(() => {});
        }
        if (data.audio) {
            await client.sendMessage(from, { audio: { url: data.audio }, mimetype: 'audio/mpeg', ptt: false }, { quoted }).catch(() => {});
        }
        if (!items.length && !data.audio) throw new Error(global.t('downloader.cobalt_no_media'));
        return;
    }

    // ponytail: asumsi instance proses server-side (default FORCE_LOCAL_PROCESSING=never); tambah merge ffmpeg lokal kalau instance dipaksa local-processing
    return reply(global.t('downloader.cobalt_local'));
};

async function sendMedia(client, from, url, filename = '', quoted) {
    const name = filename || 'cobalt';
    const caption = global.t('downloader.cobalt_caption', { name });
    if (AUDIO_EXT.test(name)) {
        return client.sendMessage(from, { audio: { url }, mimetype: 'audio/mpeg', ptt: false }, { quoted });
    }
    if (IMAGE_EXT.test(name)) {
        return client.sendMessage(from, { image: { url }, caption }, { quoted });
    }
    if (GIF_EXT.test(name)) {
        return client.sendMessage(from, { document: { url }, mimetype: 'image/gif', fileName: name, caption }, { quoted });
    }
    return client.sendMessage(from, { video: { url }, caption }, { quoted });
}

handler.command = ['cobalt', 'dl', 'download', 'unduh'];
handler.help = ['dl <link>', 'dl audio <link>'];
handler.tags = ['downloader'];
handler.desc = 'Unduh video/audio dari YouTube, TikTok, Instagram, Twitter, dll via Cobalt';
handler.limit = 1;

export default handler;
