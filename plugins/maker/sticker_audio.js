import { proto } from 'zapo-js';
import { convertToWebp, addExif } from '../../lib/converter.js';
import { convertToVoiceNote } from '../../lib/audio_converter.js';

const MAX_SESSIONS = 50;
const sessions = new Map();

//// WARNING!!!! WARNING!!!! WARNING!!!! ////
//// WARNING!!!! WARNING!!!! WARNING!!!! ////
//// WARNING!!!! WARNING!!!! WARNING!!!! ////
////                                     ////
////      DONT TOUCH THIS FUNCTION       ////
////        patchProtoInstance()         ////
////                                     ////
//// WARNING!!!! WARNING!!!! WARNING!!!! ////
//// WARNING!!!! WARNING!!!! WARNING!!!! ////
//// WARNING!!!! WARNING!!!! WARNING!!!! ////
const PATCH_VERSION = 2;
function patchProtoInstance(protoInstance) {
  const messageType = protoInstance?.Message;
  if (!messageType || messageType.__audioStickerPatchVersion === PATCH_VERSION) return;

  const stickerType = messageType.StickerMessage;
  const audioType = messageType.AudioMessage;
  const futureType = messageType.FutureProofMessage;
  if (
    !stickerType?.encode ||
    !stickerType?.decode ||
    !audioType?.encode ||
    !audioType?.decode ||
    !futureType?.encode ||
    !futureType?.decode ||
    !messageType?.encode ||
    !messageType?.decode
  ) {
    throw new Error('Zapo proto does not expose required message codecs');
  }

  const original = messageType.__original || {
    originalStickerEncode: stickerType.encode,
    originalStickerDecode: stickerType.decode,
    originalMessageEncode: messageType.encode,
    originalMessageDecode: messageType.decode,
  };
  Object.defineProperty(messageType, '__original', {
    value: original,
    configurable: true,
  });
  const { originalStickerEncode, originalMessageEncode } = original;

  stickerType.encode = function (message, writer, depth) {
    const audioMessage = message.audioMessage;
    delete message.audioMessage;
    try {
      const result = originalStickerEncode.call(this, message, writer, depth);
      if (audioMessage) {
        audioType.encode(audioMessage, result.uint32(210).fork()).ldelim();
      }
      return result;
    } finally {
      if (audioMessage) message.audioMessage = audioMessage;
    }
  };

  messageType.encode = function (message, writer, depth) {
    const audioSticker = message.audioStickerMessage;
    if (!audioSticker) {
      return originalMessageEncode.call(this, message, writer, depth);
    }

    const stickerMessage = message.stickerMessage;
    delete message.audioStickerMessage;
    delete message.stickerMessage;
    try {
      const result = originalMessageEncode.call(this, message, writer, depth);
      futureType.encode(audioSticker, result.uint32(1074).fork()).ldelim();
      return result;
    } finally {
      message.audioStickerMessage = audioSticker;
      if (stickerMessage) message.stickerMessage = stickerMessage;
    }
  };

  Object.defineProperty(messageType, '__audioStickerPatchVersion', {
    value: PATCH_VERSION,
    configurable: true,
  });
  Object.defineProperty(messageType, '__audioStickerPatched', {
    value: true,
    configurable: true,
  });
}

patchProtoInstance(proto);

function sessionKey(m) {
  return `${m.chat}:${m.sender}`;
}

function getMediaType(m) {
  // Cek apakah pesan itu sendiri (m) adalah audio/visual
  const selfMime = String(m.msg?.mimetype || m.mtype || '').toLowerCase();
  const selfIsAudio = /audio|ogg|opus|mpeg|mp3|wav|m4a|aac/.test(selfMime) || m.mtype === 'audioMessage';
  const selfIsVisual = /image|video|webp/.test(selfMime) || ['imageMessage', 'videoMessage', 'stickerMessage'].includes(m.mtype);

  // Jika pesan itu sendiri adalah audio (misal VN baru dikirim membalas bot), utamakan pesan itu sendiri!
  if (selfIsAudio) {
    return {
      source: m,
      mime: selfMime,
      visual: false,
      audio: true,
    };
  }

  // Jika pesan membalas (quoted) media
  const quoted = m.quoted;
  if (quoted) {
    const qMime = String(quoted.msg?.mimetype || quoted.mtype || '').toLowerCase();
    const qIsAudio = /audio|ogg|opus|mpeg|mp3|wav|m4a|aac/.test(qMime) || quoted.mtype === 'audioMessage';
    const qIsVisual = /image|video|webp/.test(qMime) || ['imageMessage', 'videoMessage', 'stickerMessage'].includes(quoted.mtype);

    if (qIsAudio || qIsVisual) {
      return {
        source: quoted,
        mime: qMime,
        visual: qIsVisual,
        audio: qIsAudio,
      };
    }
  }

  // Fallback ke m
  return {
    source: m,
    mime: selfMime,
    visual: selfIsVisual,
    audio: selfIsAudio,
  };
}

function purgeExpiredSessions(now = Date.now()) {
  for (const [key, session] of sessions) {
    if (!session.processing && now >= session.expiresAt) sessions.delete(key);
  }
}

async function sendAudioSticker(client, m, stickerBuffer, audioBuffer, isAnimated = false, tu = global.t) {
  patchProtoInstance(proto);
  const opusBuffer = await convertToVoiceNote(audioBuffer);
  if (!opusBuffer?.length) throw new Error(tu('sticker_audio.err_opus_fail'));

  const [stickerUpload, audioUpload] = await Promise.all([
    client.message.upload(stickerBuffer, {
      type: 'sticker',
      mimetype: 'image/webp',
    }),
    client.message.upload(opusBuffer, {
      type: 'ptt',
      mimetype: 'audio/ogg; codecs=opus',
    }),
  ]);

  const stickerMessage = {
    ...stickerUpload,
    mimetype: 'image/webp',
    isAnimated,
    audioMessage: {
      ...audioUpload,
      mimetype: 'audio/ogg; codecs=opus',
      ptt: true,
    },
  };

  await client.message.send(
    m.chat,
    {
      audioStickerMessage: { message: { stickerMessage } },
      stickerMessage,
    },
    { quote: { key: m.key } }
  );
}

async function convertToAudioSticker(client, m, commandTrigger, tu = global.t) {
  const { source, mime, visual, audio } = getMediaType(m);
  const key = sessionKey(m);
  purgeExpiredSessions();

  if (!visual && !audio) {
    const helpMsg = tu('sticker_audio.help', { cmd: commandTrigger });
    if (m.reply) return await m.reply(helpMsg);
    return;
  }

  if (audio) {
    const session = sessions.get(key);
    if (!session || session.expiresAt <= Date.now()) {
      const errPrompt = tu('sticker_audio.need_visual', { cmd: commandTrigger });
      if (m.reply) return await m.reply(errPrompt);
      return;
    }
    if (session.processing) {
      if (m.reply) return await m.reply(tu('sticker.audio_processing'));
      return;
    }
    session.processing = true;
    try {
      const audioBytes = await source.download?.();
      if (!audioBytes?.length) throw new Error(tu('sticker_audio.err_audio_download'));
      await sendAudioSticker(
        client,
        m,
        session.sticker,
        audioBytes,
        session.isAnimated,
        tu
      );
      sessions.delete(key);
      return;
    } catch (error) {
      session.processing = false;
      throw error;
    }
  }

  const media = await source.download?.();
  if (!media?.length) throw new Error(tu('sticker_audio.err_media_download'));

  const isVideo = /video/.test(mime) || source.mtype === 'videoMessage';
  const isSticker = /webp/.test(mime) || source.mtype === 'stickerMessage';

  let webpBuffer;
  if (isSticker) {
    webpBuffer = media;
  } else {
    webpBuffer = await convertToWebp(media, isVideo ? 'video' : 'image');
  }

  const stickerBuffer = await addExif(webpBuffer, 'AMBATRON');

  if (isVideo) {
    await sendAudioSticker(client, m, stickerBuffer, media, true, tu);
    return;
  }

  if (sessions.size >= MAX_SESSIONS) {
    const oldestKey = sessions.keys().next().value;
    if (oldestKey) sessions.delete(oldestKey);
  }
  sessions.set(key, {
    sticker: stickerBuffer,
    expiresAt: Date.now() + 120000,
    processing: false,
    isAnimated: false,
  });

  if (m.reply) {
    await m.reply(tu('sticker_audio.media_received'));
  }
}

function hasActiveSession(m) {
  purgeExpiredSessions();
  const session = sessions.get(sessionKey(m));
  return Boolean(session && !session.processing);
}

const handler = async (m, extra) => {
  const tu = extra.tu || global.t;
  const client = extra.client || extra.conn;
  const usedPrefix = extra.usedPrefix || '.';
  const command = extra.command || 's2';

  // 1. Jika ini command langsung (e.g. .s2, .sticker2)
  if (extra.command && handler.command.includes(extra.command.toLowerCase())) {
    await convertToAudioSticker(client, m, `${usedPrefix}${command}`, tu);
    return true;
  }

  // 2. Custom listener flow (mendengar audio/VN setelah kirim gambar)
  purgeExpiredSessions();
  const key = sessionKey(m);
  const session = sessions.get(key);
  if (!session || session.processing) return false;

  const { source, audio: isAudio } = getMediaType(m);
  if (!isAudio) return false;

  session.processing = true;
  if (typeof m.react === 'function') {
    try { await m.react('⏳'); } catch (_) {}
  }
  try {
    const audioBuffer = await source.download?.();
    if (!audioBuffer?.length) throw new Error(tu('sticker_audio.err_audio_download'));
    await sendAudioSticker(
      client,
      m,
      session.sticker,
      audioBuffer,
      session.isAnimated,
      tu
    );
    sessions.delete(key);
    if (typeof m.react === 'function') {
      try { await m.react('✅'); } catch (_) {}
    }
    return true;
  } catch (error) {
    session.processing = false;
    if (typeof m.react === 'function') {
      try { await m.react('❌'); } catch (_) {}
    }
    throw error;
  }
};

handler.command = ['s2', 'sticker2', 'stiker2'];
handler.help = ['s2', 'sticker2'];
handler.tags = ['maker'];
handler.desc = 'Buat stiker WhatsApp bersuara (audio/VN)';
handler.custom = true;
handler.hasActiveSession = hasActiveSession;

export { patchProtoInstance, hasActiveSession };
export default handler;
