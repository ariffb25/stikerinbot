/**
 * test/brat_test.js — renderer brat (lib/brat.js).
 * Cek output nyata: dimensi, magic bytes, warna, rata kiri, dan perilaku teks.
 * Render butuh @napi-rs/canvas — kalau native module gagal dimuat di CI tanpa
 * dependensi, test di-skip, bukan gagal palsu.
 */
import { describe, expect, test } from 'bun:test';
import { renderBrat, renderBratWebp, BRAT_MAX_CHARS } from '../lib/brat.js';

const hasCanvas = await import('@napi-rs/canvas').then(() => true).catch(() => false);

describe('brat: konstanta', () => {
  test('batas karakter masuk akal', () => {
    expect(BRAT_MAX_CHARS).toBeGreaterThan(0);
  });
});

describe.if(hasCanvas)('brat: render', () => {
  test('PNG 512x512 dengan signature valid', async () => {
    const { buffer, width, height, fontSize } = await renderBrat('halo dunia');
    expect(width).toBe(512);
    expect(height).toBe(512);
    expect(fontSize).toBeGreaterThan(0);
    expect(buffer.subarray(0, 8)).toEqual(
      Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
    );
  });

  test('WebP menghasilkan magic bytes RIFF/WEBP', async () => {
    const { buffer } = await renderBratWebp('sweat');
    expect(buffer.subarray(0, 4).toString()).toBe('RIFF');
    expect(buffer.subarray(8, 12).toString()).toBe('WEBP');
  });

  test('latar putih, teks hitam', async () => {
    const { createCanvas, Image } = await import('@napi-rs/canvas');
    const { buffer } = await renderBrat('tes warna');
    const img = new Image();
    img.src = buffer;
    const c = createCanvas(img.width, img.height);
    const ctx = c.getContext('2d');
    ctx.drawImage(img, 0, 0);

    const corner = ctx.getImageData(2, 2, 1, 1).data;
    expect(corner[0]).toBe(255);
    expect(corner[1]).toBe(255);
    expect(corner[2]).toBe(255);

    const { data } = ctx.getImageData(0, 0, img.width, img.height);
    let dark = 0;
    for (let i = 0; i < data.length; i += 4) {
      if (data[i] < 90 && data[i + 1] < 90 && data[i + 2] < 90) dark++;
    }
    expect(dark).toBeGreaterThan(500);
  });

  test('teks rata kiri di pinggir kotak', async () => {
    const { createCanvas, Image } = await import('@napi-rs/canvas');
    const { buffer } = await renderBrat('halo dunia');
    const img = new Image();
    img.src = buffer;
    const c = createCanvas(img.width, img.height);
    const ctx = c.getContext('2d');
    ctx.drawImage(img, 0, 0);
    const { data } = ctx.getImageData(0, 0, img.width, img.height);

    let minX = 1e9;
    for (let y = 0; y < img.height; y++) {
      for (let x = 0; x < img.width; x++) {
        const i = (y * img.width + x) * 4;
        if (data[i] < 200 && data[i + 1] < 200 && data[i + 2] < 200) {
          if (x < minX) minX = x;
          break;
        }
      }
    }
    // padding = 3.33% * 512 ≈ 17px, blur 2px boleh menggeser ±5px.
    expect(minX).toBeGreaterThan(8);
    expect(minX).toBeLessThan(30);
  });

  test('teks panjang tetap muat (font mengecil, bukan overflow)', async () => {
    const short = await renderBrat('halo');
    const long = await renderBrat('kata '.repeat(30).trim());
    expect(long.fontSize).toBeLessThan(short.fontSize);
    expect(long.buffer.length).toBeGreaterThan(0);
  });

  test('baris paksa lewat newline dan "|"', async () => {
    const a = await renderBrat('satu\ndua\ntiga');
    const b = await renderBrat('satu|dua|tiga');
    expect(a.buffer.length).toBeGreaterThan(0);
    expect(b.buffer.length).toBeGreaterThan(0);
    expect(a.fontSize).toBe(b.fontSize);
  });

  test('teks kosong ditolak', async () => {
    await expect(renderBrat('   ')).rejects.toThrow();
  });

  test('ukuran kustom dihormati', async () => {
    const { width, height } = await renderBrat('tes', { size: 256 });
    expect(width).toBe(256);
    expect(height).toBe(256);
  });
});
