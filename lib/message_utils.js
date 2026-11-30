import fs from 'fs';
import { renderTerminalImage } from './terminal_image.js';

/**
 * Utilitas pesan murni (tanpa state client): parse tipe/teks konten, konversi
 * ke proto, dan log teks pesan keluar ke chat.log.
 */

export function appendChatLog(CHAT_LOG_FILE, line) {
  fs.promises.appendFile(CHAT_LOG_FILE, line, 'utf8').catch(() => {});
}

/**
 * Ambil isi pesan asli dengan membungkus view-once / ephemeral / document-with-caption.
 */
export function getRealMessage(message) {
  if (!message) return message;
  if (message.ephemeralMessage?.message) return getRealMessage(message.ephemeralMessage.message);
  if (message.viewOnceMessage?.message) return getRealMessage(message.viewOnceMessage.message);
  if (message.viewOnceMessageV2?.message) return getRealMessage(message.viewOnceMessageV2.message);
  if (message.viewOnceMessageV2Extension?.message)
    return getRealMessage(message.viewOnceMessageV2Extension.message);
  if (message.documentWithCaptionMessage?.message)
    return getRealMessage(message.documentWithCaptionMessage.message);
  return message;
}

export function getMessageType(msg) {
  const content = getRealMessage(msg.message);
  if (!content) return 'Other';
  if (content.conversation || content.extendedTextMessage?.text) return 'Text';
  if (content.imageMessage) return 'Image';
  if (content.stickerMessage) return 'Sticker';
  if (content.audioMessage) return 'Audio';
  if (content.videoMessage) return content.videoMessage.gifPlayback ? 'GIF' : 'Video';
  if (content.documentMessage) {
    const mime = content.documentMessage.mimetype || '';
    if (mime.startsWith('image/')) return 'Image (File)';
    if (mime.startsWith('video/')) return 'Video (File)';
    return 'Document';
  }
  return 'Other';
}

export function getMessageText(msg) {
  const content = getRealMessage(msg.message);
  if (!content) return '';
  return (
    content.conversation ||
    content.extendedTextMessage?.text ||
    content.imageMessage?.caption ||
    content.videoMessage?.caption ||
    content.documentMessage?.caption ||
    content.buttonsResponseMessage?.selectedButtonId ||
    content.listResponseMessage?.singleSelectReply?.selectedRowId ||
    content.templateButtonReplyMessage?.selectedId ||
    ''
  );
}

export function parseOutgoingContent(content) {
  if (typeof content === 'string') {
    return { mtype: 'conversation', text: content, media: null };
  }
  if (!content || typeof content !== 'object') {
    return { mtype: 'Other', text: String(content || ''), media: null };
  }
  if (content.type) {
    let mtype = 'Other';
    let text = '';
    const media = content.media || null;
    switch (content.type) {
      case 'text':
        mtype = 'extendedTextMessage';
        text = content.text || '';
        break;
      case 'image':
        mtype = 'imageMessage';
        text = content.caption || '';
        break;
      case 'video':
        mtype = 'videoMessage';
        text = content.caption || '';
        break;
      case 'sticker':
        mtype = 'stickerMessage';
        text = '';
        break;
      case 'audio':
        mtype = 'audioMessage';
        text = content.ptt ? '(Voice Note)' : '(Audio)';
        break;
      case 'document':
        mtype = 'documentMessage';
        text = content.caption || content.fileName || '';
        break;
      case 'reaction':
        mtype = 'reactionMessage';
        text = content.emoji || '';
        break;
      case 'revoke':
        mtype = 'protocolMessage';
        text = '(Revoke Message)';
        break;
      default:
        mtype = `${content.type}Message`;
        text = content.text || content.caption || content.body || '';
        break;
    }
    return { mtype, text, media };
  }

  if (content.interactiveMessage) {
    return {
      mtype: 'interactiveMessage',
      text: content.interactiveMessage.body?.text || '',
      media: null
    };
  }

  const mtype = getMessageType({ message: content }) || 'Other';
  const text = getMessageText({ message: content }) || '';
  return { mtype, text, media: null };
}

export function toProtoMessage(content, parsed) {
  if (typeof content === 'string') {
    return { conversation: content };
  }
  if (content && typeof content === 'object') {
    if (content.type) {
      switch (content.type) {
        case 'text':
          return { conversation: content.text };
        case 'image':
          return { imageMessage: { caption: content.caption } };
        case 'video':
          return { videoMessage: { caption: content.caption } };
        case 'sticker':
          return { stickerMessage: {} };
        case 'audio':
          return { audioMessage: {} };
        case 'document':
          return { documentMessage: { caption: content.caption, fileName: content.fileName } };
        default:
          return content;
      }
    }
    return content;
  }
  return { conversation: String(content || '') };
}
