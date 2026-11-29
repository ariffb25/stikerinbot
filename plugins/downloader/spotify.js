import { getSpotify } from '../../lib/spotify.js';

const handler = async (m, { client, from, text, usedPrefix, command, reply }) => {
    let input = (text || '').trim();
    if (!input && m.quoted) {
        input = (m.quoted.text || m.quoted.caption || '').trim();
    }

    if (!input) {
        return reply(global.t('downloader.spotify_no_input', { prefix: usedPrefix || '.', cmd: command }));
    }

    const quotedMsg = { key: m.key };

    const track = await getSpotify(input);

    const caption = global.t('downloader.spotify_caption', {
        title: track.title || '-',
        artist: track.artist || '-',
        duration: track.duration || '-',
        album: track.album ? `• *Album:* ${track.album}\n` : '',
        date: track.date ? `• *Rilis:* ${track.date}\n` : '',
        link: track.spotify,
    });

    if (track.cover) {
        await client.sendMessage(from, { image: { url: track.cover }, caption }, { quoted: quotedMsg });
    } else {
        await reply(caption);
    }

    await client.sendMessage(from, {
        audio: { url: track.download },
        mimetype: 'audio/mpeg',
        fileName: `${track.title} - ${track.artist}.mp3`,
        ptt: false
    }, { quoted: quotedMsg });
};

handler.command = ['spotify', 'spotidown', 'spotplay', 'sp'];
handler.help = ['spotify <judul/link>'];
handler.tags = ['downloader'];
handler.desc = 'Cari dan download audio/lagu dari Spotify';
handler.limit = 1;

export default handler;
