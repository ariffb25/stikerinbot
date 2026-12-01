import { convertWebpToMedia } from '../../lib/converter.js';

const handler = async (m, { client, from, reply, tu }) => {
  const q = m.quoted || m;

  let stickerMessage =
    q.mtype === 'stickerMessage' || q.msg?.stickerMessage || q.msg?.mimetype?.includes('webp');
  if (!stickerMessage) {
    return reply(tu('error.no_sticker'));
  }

  const isAnimated = Boolean(q.msg?.isAnimated || q.msg?.stickerMessage?.isAnimated);
  const buffer = await q.download();
  const result = await convertWebpToMedia(buffer, isAnimated);

  if (result.isVideo) {
    await client.sendMessage(
      from,
      { video: result.buffer, mimetype: 'video/mp4', caption: tu('toimg.success_video') },
      { quoted: { key: m.key } }
    );
  } else {
    await client.sendMessage(
      from,
      { image: result.buffer, mimetype: 'image/png', caption: tu('toimg.success_image') },
      { quoted: { key: m.key } }
    );
  }
};

handler.command = ['toimg', 'tovideo', 'tovid'];
handler.help = ['toimg'];
handler.tags = ['maker'];
handler.desc = 'Ubah stiker jadi gambar/video';
export default handler;
