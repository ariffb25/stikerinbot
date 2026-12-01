# AMBATRON 🚀

Bot WhatsApp modern, ringan, dan cepat berbasis engine **zapo-js** dengan runtime **Bun**.

---

## ⚡ Instalasi Cepat (Rekomendasi)

Gunakan wizard instalasi interaktif untuk setup database, nomor bot, dan langsung memunculkan kode pairing WhatsApp:

```bash
bash setup.sh
```

_(atau via `bun run setup`)_

Wizard akan memandu Anda untuk:

1. Memilih driver database (hanya `sqlite` yang didukung saat ini).
2. Memasukkan nomor WhatsApp bot (format: `628xxxxxxxxxx`).
3. Memasukkan nomor WhatsApp Owner.
4. Menghasilkan file `.env` otomatis dan memunculkan **Kode Pairing 8 Karakter** di terminal.

---

## 🛠️ Instalasi Manual

### 1. Kebutuhan Sistem (OS Linux / Ubuntu / Debian)

- [Bun](https://bun.sh) (v1.2+)
- `ffmpeg` (Pengolahan audio & video)
- `libwebp-tools` & `imagemagick` (Konversi stiker WebP)
- `pm2` (Opsional, untuk process supervisor di production)

```bash
sudo apt update && sudo apt install -y ffmpeg webp imagemagick
```

### 2. Pasang Dependensi

```bash
bun install
```

### 3. Konfigurasi Environment (`.env`)

Salin file `.env.example` ke `.env`:

```bash
cp .env.example .env
```

Contoh isi `.env`:

```env
SESSION_DIR=session_auth
PHONE_NUMBER=6281234567890
OWNER_NUMBER=6281234567890

# Database Driver: sqlite (satu-satunya driver yang didukung)
DB_DRIVER=sqlite

COMMAND_COOLDOWN_MS=1500
```

---

## 📲 Menghubungkan Bot ke WhatsApp (Pairing Code)

1. Jalankan bot:
   ```bash
   bun index.js
   ```
2. Kode pairing 8 karakter akan muncul di terminal (contoh: `ABCD-1234`).
3. Buka WhatsApp di ponsel Anda:
   - Ketuk menu titik tiga (⋮) atau **Pengaturan**.
   - Pilih **Perangkat Tertaut** > **Tautkan Perangkat**.
   - Pilih **Tautkan dengan nomor telepon saja**.
   - Masukkan 8 karakter kode pairing dari terminal.
4. Bot berhasil terhubung dan siap digunakan!

---

## 🚀 Menjalankan Bot

### Mode Development

```bash
# Menjalankan langsung
bun index.js

# Mode auto-reload saat edit file
bun dev
```

### Pemasangan Production (PM2)

```bash
# Menjalankan via PM2
pm2 start ecosystem.config.cjs

# Simpan state agar auto-start saat VPS reboot
pm2 save
pm2 startup

# Monitoring log real-time
pm2 logs ambatron
```

### Menjalankan Unit Test

```bash
bun test
```

Perintah bantu lain:

```bash
bun run i18n:check    # gate wajib: tidak ada string user-facing hardcoded
bun run docs:update   # sinkronisasi dokumentasi zapo
bun run ci            # seluruh pipeline CI, sama persis dengan GitHub Actions
```

### Pipeline CI

Workflow ada di `.github/workflows/ci.yml` — jalan di setiap push ke `main` dan
setiap PR. Enam gate, tidak ada yang boleh di-skip:

| Job              | Isi                                                                            |
| ---------------- | ------------------------------------------------------------------------------ |
| Lint & Format    | `eslint --max-warnings=0`, `prettier --check`                                  |
| i18n Guard       | tidak ada string hardcoded + paritas key id/en                                 |
| Unit Tests       | 100+ test, coverage lcov, JUnit, gate tanpa test ter-skip                      |
| Boot Smoke       | import semua `lib/`, plugin loader, command unik, paritas locale, bundle entry |
| Dependency Audit | `bun audit --audit-level=high`                                                 |
| CI OK            | gate agregat — satu-satunya check yang perlu diwajibkan di branch protection   |

Versi Bun dibaca dari `.bun-version` supaya lokal dan CI identik.

---

## 👥 Pengaturan Grup (Welcome, Leave, Promote, Demote)

Bot mendukung template kustom notifikasi keanggotaan grup (khusus Admin grup):

- `.setwelcome <teks>` : Mengatur teks sambutan member baru
- `.setleave <teks>` : Mengatur teks ucapan member keluar/dikeluarkan
- `.setpromote <teks>` : Mengatur notifikasi member diangkat jadi Admin
- `.setdemote <teks>` : Mengatur notifikasi Admin diturunkan pangkat

_Placeholder variabel yang didukung:_

- `@user` : Tag member bersangkutan
- `@subject` : Nama/judul grup
- `@desc` : Deskripsi grup

---

## 📄 Lisensi

Proyek ini dilisensikan di bawah lisensi [MIT](LICENSE).
