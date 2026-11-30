import './config.js';
import fs from 'fs';
import axios from 'axios';

const fetchStream = async (url, defaultMime) => {
  const res = await axios.get(url, { responseType: 'stream', timeout: 60000 });
  const mimetype = res.headers?.['content-type']?.split(';')?.[0] || defaultMime;
  const cl = res.headers?.['content-length'];
  if (cl && parseInt(cl, 10) === 0) {
    throw new Error(global.t('error.media_stream_empty'));
  }
  return { media: res.data, mimetype };
};

/**
 * Resolve payload media: Buffer, stream, { url }, remote URL, atau local path.
 * Path lokal dikembalikan apa adanya (zapo yang membuka filenya).
 */
export async function resolveMediaSource(mediaInput, defaultMime = '') {
  if (!mediaInput) return { media: null, mimetype: defaultMime };
  if (Buffer.isBuffer(mediaInput) || mediaInput instanceof Uint8Array) {
    return { media: mediaInput, mimetype: defaultMime };
  }
  if (typeof mediaInput === 'object' && typeof mediaInput.pipe === 'function') {
    return { media: mediaInput, mimetype: defaultMime };
  }
  if (typeof mediaInput === 'object' && mediaInput.url) {
    return fetchStream(mediaInput.url, defaultMime);
  }
  if (typeof mediaInput === 'string') {
    if (/^https?:\/\//i.test(mediaInput)) return fetchStream(mediaInput, defaultMime);
    if (fs.existsSync(mediaInput)) return { media: mediaInput, mimetype: defaultMime };
  }
  return { media: mediaInput, mimetype: defaultMime };
}
