/**
 * test/audio_converter_test.js
 * Bahasa: JavaScript (ESM, Bun). Target: lib/audio_converter.js.
 *
 * Konversi voice note butuh binary `ffmpeg` dengan encoder libopus. Test ini
 * sengaja melakukan konversi sungguhan (bukan mock): kalau runner tidak punya
 * ffmpeg, fitur PTT mati diam-diam — dan itu harus kelihatan.
 *
 * Di lingkungan tanpa ffmpeg, test di-skip dengan alasan yang jelas, bukan
 * dipalsukan jadi lulus.
 */

import { describe, expect, test } from 'bun:test';
import { execSync } from 'node:child_process';
import { convertToVoiceNote } from '../lib/audio_converter.js';

const hasFfmpeg = (() => {
  try {
    execSync('ffmpeg -hide_banner -encoders', { stdio: 'pipe' });
    return true;
  } catch {
    return false;
  }
})();

const hasLibopus = (() => {
  if (!hasFfmpeg) return false;
  try {
    const out = execSync('ffmpeg -hide_banner -encoders', { stdio: 'pipe' }).toString();
    return /libopus/.test(out);
  } catch {
    return false;
  }
})();

/** WAV PCM 16-bit mono senyap — input kecil yang pasti bisa didekode ffmpeg. */
function silentWav({ seconds = 0.2, sampleRate = 8000 } = {}) {
  const frames = Math.round(seconds * sampleRate);
  const data = Buffer.alloc(frames * 2);
  const header = Buffer.alloc(44);
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + data.length, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20); // PCM
  header.writeUInt16LE(1, 22); // mono
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(sampleRate * 2, 28); // byte rate
  header.writeUInt16LE(2, 32); // block align
  header.writeUInt16LE(16, 34); // bits per sample
  header.write('data', 36);
  header.writeUInt32LE(data.length, 40);
  return Buffer.concat([header, data]);
}

describe('convertToVoiceNote', () => {
  test.skipIf(!hasLibopus)('menghasilkan kontainer Ogg/Opus yang valid', async () => {
    const out = await convertToVoiceNote(silentWav());

    expect(Buffer.isBuffer(out)).toBe(true);
    // Ogg page magic: "OggS". WhatsApp PTT wajib Ogg container.
    expect(out.subarray(0, 4).toString('latin1')).toBe('OggS');
    // Codec header OpusHead ada di awal page pertama.
    expect(out.includes(Buffer.from('OpusHead'))).toBe(true);
    expect(out.length).toBeGreaterThan(50);
  });

  test.skipIf(!hasLibopus)('mono 48kHz sesuai spesifikasi PTT WhatsApp', async () => {
    const out = await convertToVoiceNote(silentWav());
    const headIdx = out.indexOf(Buffer.from('OpusHead'));
    expect(headIdx).toBeGreaterThan(-1);

    // Struktur OpusHead: magic(8) version(1) channels(1) preSkip(2) inputRate(4)...
    const channels = out.readUInt8(headIdx + 9);
    const inputRate = out.readUInt32LE(headIdx + 12);
    expect(channels).toBe(1);
    expect(inputRate).toBe(48000);
  });

  test.skipIf(!hasFfmpeg)('menolak input yang bukan audio', async () => {
    await expect(convertToVoiceNote(Buffer.from('ini bukan audio sama sekali'))).rejects.toThrow();
  });
});
