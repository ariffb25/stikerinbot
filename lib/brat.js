/**
 * lib/brat.js — renderer teks gaya "brat" → PNG/WebP 512x512 siap stiker WhatsApp.
 * Runtime: Bun · Deps: @napi-rs/canvas · Target: server tanpa GPU.
 *
 * Di-port dari https://github.com/Jalpan04/brat-text-generator:
 *   body.white : bg #FFFFFF, teks #000000, font arial_narrow-webfont.woff
 *   #textOverlay: width 600, height 400, padding 20, line-height 1, blur(2px)
 *   textFit    : min 8, max 200 (binary search lebar + tinggi)
 *   saveButton : drawImage dengan filter blur(4px) di atas hasil html2canvas
 * Jadi blur total = 2px di overlay + 4px saat export, seperti di repo.
 * Satu-satunya beda: text-align: left, bukan justify.
 */
import fs from 'fs';
import path from 'path';
import { createCanvas, GlobalFonts } from '@napi-rs/canvas';

const FONT_FILE = path.join(process.cwd(), 'assets', 'fonts', 'arial_narrow-webfont.woff');
const FAMILY = 'Brat Narrow';
const FALLBACK = 'Arial Narrow';

export const BRAT_MAX_CHARS = 450;

/** Nilai visual, diskalakan relatif terhadap `size` (default 512). */
const STYLE = {
  bg: '#FFFFFF',
  fg: '#000000',
  weight: 500,
  lineH: 1.0,
  // Kontainer referensi 600px dengan padding 20px → 3.33% tiap sisi.
  padRatio: 0.0333,
  // maxFontSize 200 pada kontainer 600 → 0.333 * size.
  maxSizeRatio: 0.333,
  overlayBlur: 2,
  exportBlur: 4
};

let fontResolved = null;
function fontFamily() {
  if (fontResolved) return fontResolved;
  try {
    if (fs.existsSync(FONT_FILE)) {
      GlobalFonts.registerFromPath(FONT_FILE, FAMILY);
      fontResolved = FAMILY;
      return fontResolved;
    }
    console.warn('[Brat] assets/fonts/arial_narrow-webfont.woff tidak ada, pakai font sistem');
  } catch (e) {
    console.warn('[Brat] Gagal memuat Arial Narrow:', e.message);
  }
  fontResolved = FALLBACK;
  return fontResolved;
}

function applyFont(ctx, size) {
  ctx.font = `${STYLE.weight} ${size}px "${fontFamily()}", "${FALLBACK}", sans-serif`;
}

function wrapWords(ctx, words, maxWidth) {
  const lines = [];
  let line = '';
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (!line || ctx.measureText(next).width <= maxWidth) {
      line = next;
    } else {
      lines.push(line);
      line = word;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/**
 * Pecah teks jadi baris: `\n` atau `|` = patah baris paksa,
 * sisanya di-wrap otomatis sesuai lebar kotak.
 */
function layoutLines(ctx, text, maxWidth) {
  const out = [];
  for (const segment of String(text).split(/\n|\|/)) {
    const words = segment.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) continue;
    out.push(...wrapWords(ctx, words, maxWidth));
  }
  return out.length ? out : [String(text)];
}

/**
 * textFit: ukuran font terbesar yang masih muat di kotak.
 * `squeeze` < 1 dipakai kalau satu kata tanpa spasi lebih lebar dari kotak.
 */
function fitBlock(ctx, text, boxW, boxH, maxSize) {
  let lo = 8,
    hi = maxSize,
    best = 8,
    bestLines = [text];
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    applyFont(ctx, mid);
    const lines = layoutLines(ctx, text, boxW);
    const widest = Math.max(...lines.map((l) => ctx.measureText(l).width));
    if (widest <= boxW + 0.5 && lines.length * mid * STYLE.lineH <= boxH) {
      best = mid;
      bestLines = lines;
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }
  applyFont(ctx, best);
  const widest = Math.max(...bestLines.map((l) => ctx.measureText(l).width));
  return { size: best, lines: bestLines, squeeze: widest > boxW ? boxW / widest : 1 };
}

/**
 * Render teks jadi gambar brat: hitam di atas putih, rata kiri, blur 2px + 4px.
 * @param {string} rawText
 * @param {{ size?: number, format?: 'png'|'webp' }} [options]
 * @returns {Promise<{ buffer: Buffer, fontSize: number, width: number, height: number }>}
 */
export async function renderBrat(rawText, options = {}) {
  const text = String(rawText ?? '')
    .replace(/\r/g, '')
    .trim();
  if (!text) throw new Error('brat: empty text');

  const size = Number(options.size) > 0 ? Math.min(1024, Math.round(Number(options.size))) : 512;
  const format = options.format === 'webp' ? 'webp' : 'png';

  const canvas = createCanvas(size, size);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = STYLE.bg;
  ctx.fillRect(0, 0, size, size);

  const pad = size * STYLE.padRatio;
  const boxW = size - pad * 2;
  const boxH = size - pad * 2;
  const maxSize = Math.max(12, Math.round(size * STYLE.maxSizeRatio));

  // Teks digambar tajam di layer sendiri. Filter canvas bekerja per operasi
  // gambar — kalau tiap kata di-blur sendiri, sambungan antar kata bergaris.
  const layer = createCanvas(size, size);
  const tctx = layer.getContext('2d');
  tctx.fillStyle = STYLE.fg;
  const fit = fitBlock(tctx, text, boxW, boxH, maxSize);
  const fontSize = fit.size;
  const lineH = fontSize * STYLE.lineH;
  let y = size / 2 - (fit.lines.length * lineH) / 2 + lineH / 2;

  tctx.textAlign = 'left';
  tctx.textBaseline = 'middle';

  // Satu kata yang lebih lebar dari kotak: peras horizontal di sekitar tengah.
  const squeeze = fit.squeeze;
  if (squeeze < 1) {
    tctx.save();
    tctx.translate(size / 2, 0);
    tctx.scale(squeeze, 1);
    tctx.translate(-size / 2, 0);
  }

  // Sesuai permintaan: text-align: left. Satu fillText per baris juga
  // menghindari garis sambungan blur antar kata.
  for (const line of fit.lines) {
    tctx.fillText(line, pad, y);
    y += lineH;
  }
  if (squeeze < 1) tctx.restore();

  // filter: blur(2px) pada #textOverlay.
  ctx.filter = `blur(${STYLE.overlayBlur}px)`;
  ctx.drawImage(layer, 0, 0);
  ctx.filter = 'none';

  // saveButton: ctx.filter = 'blur(4px)' di atas canvas hasil capture.
  const out = createCanvas(size, size);
  const octx = out.getContext('2d');
  octx.filter = `blur(${STYLE.exportBlur}px)`;
  octx.drawImage(canvas, 0, 0);
  octx.filter = 'none';

  const buffer = await out.encode(format, 95);
  return { buffer, fontSize, width: size, height: size };
}

/** Render lalu keluarkan WebP 512x512 siap stiker (tanpa EXIF; pakai addExif() di caller). */
export async function renderBratWebp(rawText, options = {}) {
  return renderBrat(rawText, { ...options, format: 'webp' });
}
