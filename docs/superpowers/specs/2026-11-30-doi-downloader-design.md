# Desain ringkas: downloader DOI / arXiv

Disetujui Rover 2026-11-30: cakupan "OA/arXiv + sci-hub always".

## Intent
Perintah `.doi` menerima DOI atau arXiv ID, lalu mengirim PDF sebagai dokumen WhatsApp.

## Goals
- Satu command untuk DOI/arXiv, tanpa API berbayar.
- Rute legal dulu (OpenAlex/Crossref/arXiv), lalu fallback scraping sci-hub bila tidak ada OA.
- Semua string user-facing lewat `tu()`; `bun run i18n:check` hijau.

## Non-goals
- Pencarian judul fuzzy, multi-hasil, ekstraksi teks PDF.
- Proxy rotator / solver proof-of-work sci-hub.wf.

## Constraints
- Bun ESM, plugin `plugins/downloader/*.js`, pola `handler.command`.
- Zapo: `client.sendMessage(jid, { document: path, ... })`, path lokal lebih baik daripada Buffer (stream, memory flat).
- Bounded temp file, hapus di `finally`.

## Alur
1. Normalisasi input → `{type: 'doi'|'arxiv', value}`; validasi regex di trust boundary.
2. arXiv ID → `https://arxiv.org/pdf/<id>`.
3. DOI → OpenAlex `works/<doi>`, ambil `pdf_url` dari `best_oa_location` / `primary_location` / `locations[]`, atau `arxiv.org/abs|pdf` → URL PDF arXiv. Fallback Crossref hanya untuk metadata caption.
4. Bukan OA → mirror sci-hub berurutan: GET `https://<mirror>/<doi>` → cari `iframe`/`embed` src ber-`.pdf` → resolve URL → GET PDF.
5. Validasi magic `%PDF-` + batas ukuran, tulis ke tmp, kirim, hapus.

## Failure modes
Input kosong, DOI invalid, tidak ditemukan, tanpa PDF, mirror captcha, download gagal/timeout, ukuran over limit, bukan PDF.

## Trade-off
sci-hub rapuh (captcha, PoW, mirror churn) dan bermasalah secara hak cipta. Rover memilih fallback selalu aktif; konsekuensinya diterima. `sci-hub.ru`/`.se` mati dari host ini, jadi default mirror `sci-hub.st`.
