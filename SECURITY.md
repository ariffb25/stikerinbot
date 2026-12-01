# Kebijakan Keamanan

## Versi yang didukung

Hanya `main`. AMBATRON berjalan sebagai proses tunggal di satu nomor WhatsApp —
tidak ada rilis bertag, jadi tidak ada backport.

## Yang perlu dilaporkan

- **Kebocoran sesi WhatsApp.** Isi `session_auth/` (atau `SESSION_DIR`) setara
  kredensial penuh perangkat tertaut. Kalau folder ini pernah ter-commit,
  ter-upload, atau terekspos lewat log, itu prioritas tertinggi.
- **Eksekusi kode dari jauh** — command handler yang bisa menyusun perintah shell
  dari teks pesan, atau `download`/`toimg` yang menerima path di luar `tmp/`.
- **Bypass otorisasi** — perintah owner/self yang bisa dijalankan nomor lain,
  termasuk lewat pesan grup atau pesan yang di-reply.
- **Kerentanan dependensi** yang belum tertangkap `bun audit`.

## Cara melapor

Pakai **GitHub Security Advisory** (tab _Security_ → _Report a vulnerability_):
<https://github.com/Ftwrr/stikerinbot/security/advisories/new>

Jangan buka issue publik untuk hal di atas — issue terbuka langsung memberi tahu
semua orang yang menjalankan bot ini, termasuk cara memakai sesi yang bocor.

Sertakan: versi Bun (`bun --version`), commit (`git rev-parse --short HEAD`),
langkah reproduksi, dan dampaknya. **Jangan tempel isi `session_auth/`, nomor
WhatsApp asli, atau token apa pun** — cukup katakan bahwa file itu ada.

## Cakupan

Repository ini adalah fork dari `ariffb25/stikerinbot`. Bug yang berasal dari
upstream sebaiknya dilaporkan ke sana juga; di sini aku hanya bisa memperbaiki
bagian yang di-maintain fork ini (gate CI, `lib/`, `scripts/`).
