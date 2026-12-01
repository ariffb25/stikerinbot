/**
 * locales/id.js — Bahasa Indonesia (default)
 * Semua string user-facing bot dikumpulkan di sini.
 * Gunakan: global.t('key') atau t('key', { var: value })
 * Variabel interpolasi: {varName}
 */

export default {
  // ── Generic ────────────────────────────────────────────────
  'error.db_not_ready': 'Database pengguna belum siap.',
  'error.user_not_found': 'User belum terdaftar di database.',
  'error.group_only': '👥 Perintah ini hanya dapat digunakan di dalam grup!',
  'error.admin_only': '⛔ Hanya Admin grup atau Owner yang bisa memakai perintah ini!',
  'error.bot_not_admin': '⚠️ Bot harus menjadi *Admin grup* untuk melakukan ini!',
  'error.no_media':
    '⚠️ Kirim foto/video (maks 14s) dengan caption *.s* atau reply media dengan *.s*',
  'error.no_sticker': '⚠️ Balas/reply stiker dengan caption *.toimg* atau *.tovideo*',
  'error.no_viewonce': '⚠️ Balas/reply pesan View-Once (Sekali Lihat) dengan caption *.rvo*',
  'error.viewonce_media_not_found': '⚠️ Media view-once tidak ditemukan pada pesan yang dibalas.',

  // ── Sticker / Maker ────────────────────────────────────────
  'sticker.audio_processing': 'Audio untuk stiker ini sedang diproses.',
  'brat.missing_text': '⚠️ Masukkan teks buat stiker brat.\n\n*Contoh:* {prefix}{cmd} halo dunia',
  'brat.too_long': '⚠️ Teksnya kepanjangan ({count}/{max} karakter). Ringkas dulu ya.',
  'brat.error': '❌ Gagal bikin stiker brat. Coba lagi sebentar.',
  'toimg.success_image': '✨ Berhasil dikonversi ke gambar!',
  'toimg.success_video': '✨ Berhasil dikonversi ke video!',

  // ── QC ─────────────────────────────────────────────────────

  // ── RVO ────────────────────────────────────────────────────
  'rvo.unlocked_label': '🔓 *[View-Once Unlocked]*',

  // ── Ping ───────────────────────────────────────────────────
  'ping.message':
    '🚀 *PONG!*\n\n⚡ *Latency:* {latency} ms\n⏱️ *Uptime:* {d}d {h}h {m}m {s}s\n💻 *Runtime:* {runtime}\n💾 *RAM Bot:* {used} MB / {total} GB\n🗄️ *Database:* {type}',

  // ── Menu ───────────────────────────────────────────────────
  'menu.cat_header': '📖 *MENU KATEGORI: {cat}*',
  'menu.cat_footer': '_Ketik *.menu* untuk melihat semua kategori._',
  'menu.all_header': '📖 *SEMUA PERINTAH BOT*',
  'menu.all_footer': '_Ketik nama perintah dengan awalan titik (contoh: *.ping*)_',
  'menu.header': '📖 *DAFTAR KATEGORI MENU*',
  'menu.show_all': '• *.menu all* (Tampilkan semua)',
  'menu.summary_footer': '_Ketik *.menu [kategori]* atau klik tombol di bawah._',
  'menu.cat_entry': '• *.menu {cat}* ({n} fitur)',

  // ── Claim ──────────────────────────────────────────────────
  'claim.cooldown':
    '⏳ Kamu sudah melakukan klaim hari ini!\nSilakan tunggu *{remaining}* lagi untuk klaim berikutnya.',
  'claim.success':
    '🎁 *KLAIM HARIAN BERHASIL!*\n\n• Bonus Didapat : *+{exp} EXP*\n• Level Sekarang: *{level}*\n• Total EXP     : *{total} EXP*',
  'claim.levelup': '\n🆙 *LEVEL UP!* Selamat, kamu naik ke *Level {level}*!',
  'claim.footer': '\n\n_Kembali lagi besok untuk klaim bonus harian berikutnya!_',

  // ── Profile ────────────────────────────────────────────────
  'profile.header': '📊 *PROFIL PENGGUNA*',
  'profile.name': '• Nama  : *{name}*',
  'profile.role': '• Role  : *{role}*',
  'profile.role_owner': '👑 Owner',
  'profile.role_user': 'User',
  'profile.level': '• Level : *{level}*',
  'profile.exp': '• EXP   : *{exp} / {next}* ({pct}%)',
  'profile.footer': '_Dapatkan EXP dengan menggunakan perintah bot secara aktif!_',
  'profile.banned': '\n• Banned: *Ya ({duration})*',
  'profile.banned_perm': 'Permanen',
  'profile.banned_duration': '{d} hari {h} jam',
  'profile.banned_hours': '{h} jam',

  // ── Leaderboard ────────────────────────────────────────────
  'lb.empty': '🏆 *LEADERBOARD LEVEL*\n\nBelum ada data pengguna.',
  'lb.header': '🏆 *TOP 10 LEADERBOARD LEVEL & EXP* 🏆',
  'lb.anon': 'Pengguna #{n}',
  'lb.row': '➥ Level: *{level}* | EXP: *{exp}*',
  'lb.footer': '_Gunakan bot secara aktif untuk mengumpulkan EXP & naik level!_',

  // ── AFK ────────────────────────────────────────────────────
  'afk.set': '😴 *@{num}* sekarang *AFK* (Away From Keyboard){reason}',
  'afk.reason_suffix': '\n💬 *Alasan:* {reason}',
  'afk.returned':
    '👋 *@{num}* telah kembali & berhenti *AFK*{reason_suffix}\n⏳ *Durasi AFK:* {duration}',
  'afk.returned_reason_suffix': ' setelah *{reason}*',
  'afk.dont_tag':
    '🤫 Jangan tag *@{num}*!\n\nDia sedang *AFK*:\n💬 *Alasan:* {reason}\n⏳ *Sudah berlalu:* {duration}',

  // ── Anti-link ──────────────────────────────────────────────
  'antilink.status_header': '🔗 *ANTI-LINK GRUP*',
  'antilink.status_active': 'AKTIF ✅',
  'antilink.status_inactive': 'NONAKTIF ❌',
  'antilink.current_status': 'Status saat ini: *{status}*',
  'antilink.hint_on': '• *.{cmd} on* — aktifkan',
  'antilink.hint_off': '• *.{cmd} off* — matikan',
  'antilink.desc': 'Saat aktif, link dari anggota non-admin otomatis dihapus.',
  'antilink.query_status': '🔗 Anti-link sekarang: *{status}*',
  'antilink.toggled': '🔗 Anti-link berhasil *{status}*.',

  // ── Group Member (add/kick/promote/demote) ─────────────────
  'member.add_invalid':
    '⚠️ Masukkan nomor yang valid atau tag/reply pengguna yang ingin ditambahkan.\nContoh: *.add 085123456789* atau *.add 6285123456789*',
  'member.add_already_in': 'ℹ️ @{n} sudah berada di dalam grup ini.',
  'member.add_success': '✅ @{n} berhasil ditambahkan ke grup.',
  'member.add_privacy_sent':
    '⚠️ Tidak dapat menambahkan @{n} secara langsung karena setelan privasi WhatsApp akun tersebut.\n\n📩 *Link undangan grup telah otomatis dikirimkan ke chat pribadi mereka.*',
  'member.add_privacy_link':
    '⚠️ Tidak dapat menambahkan @{n} secara langsung karena setelan privasi akun tersebut.\n\n🔗 Silakan bagikan link undangan grup ini ke mereka:\n{link}',
  'member.add_privacy_nolink':
    '⚠️ Tidak dapat menambahkan @{n} secara langsung karena setelan privasi akun WhatsApp mereka (Undangan hanya dapat melalui link grup).',
  'member.add_recently_left':
    '⚠️ @{n} baru saja keluar dari grup ini sehingga tidak dapat langsung dimasukkan kembali. Silakan undang melalui link grup.',
  'member.add_blocked':
    '⚠️ Tidak dapat menambahkan @{n}. Pengguna memblokir bot atau setelan privasi membatasi undangan.',
  'member.add_invalid_number': '⚠️ Nomor @{n} tidak valid atau belum terdaftar di WhatsApp.',
  'member.kick_no_target': '⚠️ Tag/reply anggota yang mau dikeluarkan.\nContoh: *.kick @user*',
  'member.kick_is_admin': '⛔ Tidak bisa mengeluarkan sesama Admin grup.',
  'member.kick_success': '✅ @{n} telah dikeluarkan dari grup.',
  'member.promote_no_target': '⚠️ Tag/reply anggota yang mau dinaikkan jadi Admin.',
  'member.promote_already': 'ℹ️ Dia sudah menjadi Admin grup.',
  'member.promote_success': '👑 @{n} sekarang menjadi Admin grup.',
  'member.demote_no_target': '⚠️ Tag/reply admin yang mau diturunkan.',
  'member.demote_not_admin': 'ℹ️ Dia bukan Admin grup.',
  'member.demote_success': '⬇️ @{n} tidak lagi menjadi Admin grup.',
  'member.invite_dm':
    '👋 Halo!\nAnda diundang oleh Admin untuk bergabung ke grup *{group}*:\n🔗 {link}',

  // ── Group: misc ────────────────────────────────────────────

  // ── Group: Anti-link warning ───────────────────────────────
  'antilink.warn':
    '⚠️ *ANTI-LINK AKTIF!*\n\nMaaf @{num}, link dilarang dikirim di grup ini. Pesanmu telah dihapus otomatis.',

  // ── Group: Approval (acc/reject/listreq) ───────────────────
  'approval.admin_only': '⛔ Hanya Admin grup yang dapat mengelola persetujuan anggota!',
  'approval.empty_list': 'ℹ️ Tidak ada antrean permintaan bergabung yang tertunda di grup ini.',
  'approval.list_header': '📋 *DAFTAR PERMINTAAN BERGABUNG ({n})*',
  'approval.list_row':
    '{i}. *+{phone}*\n • Waktu Request: {time}\n • Ketik *.acc {phone}* untuk menyetujui\n • Ketik *.reject {phone}* untuk menolak',
  'approval.list_footer': '_Ketik *.acc all* untuk menerima semua sekaligus._',
  'approval.empty_approve': 'ℹ️ Tidak ada antrean calon anggota yang perlu disetujui.',
  'approval.empty_reject': 'ℹ️ Tidak ada antrean calon anggota yang perlu ditolak.',
  'approval.no_target':
    '⚠️ Tentukan nomor target atau ketik *all*!\n\n*Contoh:*\n• *.acc 628123456789*\n• *.acc all* (Terima semua antrean)',
  'approval.no_target_reject':
    '⚠️ Tentukan nomor target atau ketik *all*!\n\n*Contoh:*\n• *.reject 628123456789*\n• *.reject all* (Tolak semua antrean)',
  'approval.approve_all': '✅ *Berhasil menyetujui seluruh ({n}) permintaan bergabung!*',
  'approval.reject_all': '🚫 *Berhasil menolak seluruh ({n}) permintaan bergabung.*',
  'approval.not_found':
    '❌ Calon anggota dengan nomor *+{phone}* tidak ditemukan dalam antrean persetujuan.',
  'approval.approve_one': '✅ Permintaan bergabung dari *+{phone}* berhasil disetujui!',
  'approval.reject_one': '🚫 Permintaan bergabung dari *+{phone}* telah ditolak.',

  // ── Group: Hidetag ─────────────────────────────────────────
  'hidetag.fetch_fail': '❌ Gagal mengambil daftar anggota grup.',
  'hidetag.no_members': '❌ Tidak ada anggota grup yang dapat di-tag.',
  'hidetag.no_input':
    '⚠️ Teks atau media mana yang ingin di-hidetag?\nContoh: *.{cmd} Pengumuman rapat* atau reply media dengan *.{cmd}*',
  'hidetag.tagall_header': '*✧ T A G A L L ✧*',
  'hidetag.everyone_default': 'Pemberitahuan penting!',

  // ── Group Info ──────────────────────────────────────────────
  'groupinfo.header': '📊 *INFO GRUP*',
  'groupinfo.name': '• *Nama* : {name}',
  'groupinfo.id': '• *ID* : {id}',
  'groupinfo.members': '• *Anggota* : {count}',
  'groupinfo.admins': '• *Admin* : {count}',
  'groupinfo.owner': '• *Owner* : {owner}',
  'groupinfo.restrict': '• *Restrict* : {mode}',
  'groupinfo.restrict_admin': 'Hanya Admin',
  'groupinfo.restrict_all': 'Semua Anggota',
  'groupinfo.desc': '• *Deskripsi* :\n{desc}',
  'groupinfo.desc_empty': '(kosong)',
  'groupinfo.setname_no_text': '⚠️ Masukkan nama grup baru.\nContoh: *.setname Grup Keren*',
  'groupinfo.setname_too_long': '⚠️ Nama grup terlalu panjang! Maksimal 100 karakter.',
  'groupinfo.setname_success': '✅ Nama grup diubah menjadi *{name}*.',
  'groupinfo.setdesc_no_text':
    '⚠️ Masukkan deskripsi grup baru.\nContoh: *.setdesc Grup diskusi santai*',
  'groupinfo.setdesc_too_long': '⚠️ Deskripsi terlalu panjang! Maksimal 2048 karakter.',
  'groupinfo.setdesc_success': '✅ Deskripsi grup berhasil diubah.',
  'groupinfo.revoke_success':
    '✅ Link undangan grup direset.\nLink baru:\nhttps://chat.whatsapp.com/{code}',
  'groupinfo.ephemeral_usage':
    '⏳ *PENGATURAN PESAN SEMENTARA*\n\n• *.ephemeral 24h* (24 Jam)\n• *.ephemeral 7d* (7 Hari)\n• *.ephemeral 90d* (90 Hari)\n• *.ephemeral off* (Matikan)',
  'groupinfo.dur_24h': '24 Jam',
  'groupinfo.dur_7d': '7 Hari',
  'groupinfo.dur_90d': '90 Hari',
  'groupinfo.dur_off': 'Mati (Off)',
  'groupinfo.ephemeral_success': '✅ Pesan sementara diatur ke: *{duration}*',

  // ── Group: misc (leave/link/setting) ───────────────────────
  'group.leave_bye': '👋 *Selamat tinggal semuanya!* Bot keluar dari grup.',
  'group.link_official':
    '🌐 *GRUP RESMI AMBATRON*\n\nGabung ke grup WhatsApp resmi AMBATRON untuk menikmati fitur terbaru & informasi update:\n\n• *Grup 1:* {link1}\n• *Grup 2:* {link2}\n\n_Silakan bergabung ke salah satu grup di atas!_',
  'group.link_no_support': '❌ Fitur pengambilan tautan grup tidak didukung oleh client ini.',
  'group.link_fail': '❌ Gagal mengambil tautan grup. Pastikan bot adalah *Admin* di grup ini!',
  'group.link_result': '🔗 *TAUTAN GRUP INI:*\n{link}',
  'group.setting_close': '🔒 *Grup Ditutup!*\nSekarang hanya Admin grup yang dapat mengirim pesan.',
  'group.setting_open': '🔓 *Grup Dibuka!*\nSekarang semua anggota grup dapat mengirim pesan.',
  'group.setting_lock':
    '🔐 *Edit Info Grup Dikunci!*\nHanya Admin yang dapat mengubah nama, deskripsi, dan ikon grup.',
  'group.setting_unlock':
    '🔓 *Edit Info Grup Dibuka!*\nSemua anggota dapat mengubah nama, deskripsi, dan ikon grup.',

  // ── Group: custom welcome/leave/promote/demote messages ────
  'setwelcome.usage':
    '📝 *PENGATURAN PESAN WELCOME*\n\nGunakan perintah ini untuk mengatur teks sambutan member baru.{current}\n\n*Format Penggunaan:*\n{cmd} <teks pesan>\n\n*Variabel yang bisa digunakan:*\n• *@user* : Men-tag member yang baru bergabung\n• *@subject* : Nama/judul grup ini\n• *@desc* : Deskripsi grup ini\n\n*Contoh:*\n{cmd} Halo kak @user! Selamat datang di @subject. Jangan lupa baca deskripsi ya:\n@desc',
  'setwelcome.current': '\n\n*Pesan Saat Ini:*\n"{msg}"',
  'setwelcome.current_default': '\n\n*Pesan Saat Ini:* (Bawaan default bot)',
  'setwelcome.saved':
    '✅ *Pesan Welcome Berhasil Disimpan!*\n\nFitur welcome di grup ini otomatis diaktifkan.',
  'setleave.usage':
    '📝 *PENGATURAN PESAN LEAVE / BYE*\n\nGunakan perintah ini untuk mengatur teks ucapan perpisahan saat ada member yang keluar/dikeluarkan dari grup.{current}\n\n*Format Penggunaan:*\n{cmd} <teks pesan>\n\n*Variabel yang bisa digunakan:*\n• *@user* : Men-tag member yang keluar\n• *@subject* : Nama/judul grup ini\n• *@desc* : Deskripsi grup ini\n\n*Contoh:*\n{cmd} Selamat tinggal kak @user 👋 Semoga sukses selalu di luar sana!',
  'setleave.current': '\n\n*Pesan Saat Ini:*\n"{msg}"',
  'setleave.current_default': '\n\n*Pesan Saat Ini:* (Bawaan default bot)',
  'setleave.saved':
    '✅ *Pesan Leave Berhasil Disimpan!*\n\nPesan perpisahan grup ini telah diperbarui.',
  'setpromote.usage':
    '📝 *PENGATURAN PESAN PROMOTE*\n\nGunakan perintah ini untuk mengatur teks saat ada member yang diangkat menjadi Admin grup.{current}\n\n*Format Penggunaan:*\n{cmd} <teks pesan>\n\n*Variabel yang bisa digunakan:*\n• *@user* : Men-tag member yang di-promote\n• *@subject* : Nama/judul grup ini\n• *@desc* : Deskripsi grup ini\n\n*Contoh:*\n{cmd} 🎉 Selamat @user telah dipromosikan menjadi Admin di @subject!',
  'setpromote.current': '\n\n*Pesan Saat Ini:*\n"{msg}"',
  'setpromote.current_default': '\n\n*Pesan Saat Ini:* (Bawaan default bot)',
  'setpromote.saved':
    '✅ *Pesan Promote Berhasil Disimpan!*\n\nNotifikasi kenaikan admin di grup ini telah diperbarui.',
  'setdemote.usage':
    '📝 *PENGATURAN PESAN DEMOTE*\n\nGunakan perintah ini untuk mengatur teks saat ada Admin yang diturunkan jabatannya menjadi member biasa.{current}\n\n*Format Penggunaan:*\n{cmd} <teks pesan>\n\n*Variabel yang bisa digunakan:*\n• *@user* : Men-tag member yang di-demote\n• *@subject* : Nama/judul grup ini\n• *@desc* : Deskripsi grup ini\n\n*Contoh:*\n{cmd} 📉 Jabatan admin @user telah diturunkan menjadi Member biasa di @subject.',
  'setdemote.current': '\n\n*Pesan Saat Ini:*\n"{msg}"',
  'setdemote.current_default': '\n\n*Pesan Saat Ini:* (Bawaan default bot)',
  'setdemote.saved':
    '✅ *Pesan Demote Berhasil Disimpan!*\n\nNotifikasi penurunan admin di grup ini telah diperbarui.',

  // ── HD Image ───────────────────────────────────────────────

  // ── Owner / generic ────────────────────────────────────────
  'owner.only': '⛔ Perintah ini khusus untuk Owner bot!',

  // ── Q ──────────────────────────────────────────────────────
  'q.no_reply': '⚠️ Balas/reply pesan yang sedang me-reply pesan lain dengan *.q*',

  // ── Downloader ─────────────────────────────────────────────
  'downloader.cobalt_no_link':
    '⚠️ Kirim link yang mau diunduh.\n\n*Contoh:*\n• *{prefix}{cmd} https://youtu.be/xxxx*\n• *{prefix}{cmd} audio https://youtu.be/xxxx*',
  'downloader.cobalt_local': '⚠️ Instance cobalt ini memakai *local processing* — belum didukung.',
  'downloader.cobalt_all_failed': '⚠️ Semua provider Cobalt gagal.',
  'downloader.spotify_no_input':
    '⚠️ Masukkan judul lagu atau link Spotify!\n\n*Contoh:*\n• *{prefix}{cmd} Faded Alan Walker*\n• *{prefix}{cmd} https://open.spotify.com/track/7qiZfU4dY1lWllzX7mPBI3*',
  'downloader.spotify_caption':
    '🎵 *SPOTIFY DOWNLOADER*\n\n• *Judul:* {title}\n• *Artis:* {artist}\n• *Durasi:* {duration}\n{album}{date}• *Link:* {link}\n\n_Sedang mengirim audio..._',

  // ── Waifu ───────────────────────────────────────────────────
  'waifu.tag_fetch_fail': 'Gagal memuat daftar tag dari Waifu API.',
  'waifu.tag_list_header': '🌸 *DAFTAR TAG WAIFU*',
  'waifu.usage':
    '*Penggunaan:*\n• `{prefix}waifu <tag>` (Contoh: `{prefix}waifu cos`)\n• `{prefix}waifu nsfw <tag>` (Khusus NSFW)\n• `{prefix}waifu` (Random SFW)',
  'waifu.nsfw_disabled':
    '⛔ Konten NSFW dinonaktifkan di grup ini! Hubungi Admin grup atau Owner bot untuk mengaktifkan.',
  'waifu.not_found':
    '⚠️ Tidak ditemukan gambar untuk tag {tag} (NSFW: {nsfw}).\nKetik *{prefix}waifu tags* untuk melihat daftar tag yang tersedia.',
  'waifu.not_found_simple': '⚠️ Tidak ditemukan gambar untuk tag *{tag}*.',
  'waifu.unknown_artist': 'Tidak diketahui',
  'waifu.caption':
    '🌸 *WAIFU*\n\n• *ID:* `{id}`\n• *Artist:* {artist}\n• *Resolusi:* {width}x{height} ({ext})\n• *NSFW:* {nsfw}\n• *Tags:* {tags}\n• *Sumber:* {source}\n\n_Ketik `{prefix}waifu tags` untuk melihat tag lainnya._',
  'waifu.section_category': '*Kategori*',
  'waifu.section_medium': '*Medium / Bentuk*',
  'waifu.section_work': '*Work / IP*',
  'waifu.section_characters': '*Karakter*',
  'waifu.nsfw_requires_key': '⛔ NSFW membutuhkan API Key. Hubungi Owner bot.',
  'waifu.all_tags': 'semua',
  'waifu.stats_fail': '⚠️ Gagal memuat statistik dari Waifu API.',
  'waifu.feed_fail': '⚠️ Gagal memuat feed terbaru dari Waifu API.',

  // ── Jadibot ─────────────────────────────────────────────────
  'jadibot.owner_only_stop': '⛔ Hanya Owner utama yang dapat mematikan bot milik orang lain!',
  'jadibot.stop_success':
    '✅ *BERHASIL STOP JADIBOT*\n\nSesi untuk nomor *+{num}* telah dihentikan, dihapus dari memori, dan file datanya dibersihkan.',
  'jadibot.stop_not_found':
    '⚠️ Sesi jadibot untuk nomor *+{num}* tidak ditemukan atau sudah tidak aktif.',
  'jadibot.list_empty': 'ℹ️ Belum ada sub-bot / kloning jadibot yang aktif saat ini.',
  'jadibot.list_header': '🤖 *DAFTAR SUB-BOT JADIBOT AKTIF* ({n})',
  'jadibot.list_row': '• *+{num}*\n  ➥ Nama: {name}\n  ➥ Status: {status}\n  ➥ Sesi: {session}',
  'jadibot.online': '🟢 Online',
  'jadibot.offline': '🔴 Terputus',
  'jadibot.list_footer': '_Ketik *.stopjadibot [nomor]* untuk mematikan sesi._',
  'jadibot.format_error':
    '⚠️ Format salah!\n\n*Contoh Penggunaan:*\n• *.jadibot 628xxxxxxxxxx* (Pairing Code)\n• *.jadibot scan* (QR Scan)\n• *.jadibot pairing* (Pairing Code nomor pengirim)\n• *.stopjadibot* (Hentikan sesi)\n• *.listjadibot* (Lihat daftar sub-bot)',
  // ── Ban / Unban ─────────────────────────────────────────────
  'ban.no_target':
    '⚠️ Masukkan nomor target atau reply pesan user!\n\n*Contoh:*\n• *.ban 628123456789*\n• Reply pesan user dengan *.ban*',
  'ban.success':
    '🚫 *USER BERHASIL DIBANNED*\n\n• Target : *+{num}*\n• Status : *Banned (Akses bot ditolak)*\n\n_Untuk membuka: *.unban +{num}*_',
  'unban.owner_only': '⛔ Pembukaan ban dilakukan manual oleh Owner. Silakan hubungi Owner bot.',
  'unban.no_target': '⚠️ Masukkan nomor target atau reply pesan target dengan *.unban <nomor>*',
  'unban.success': '✅ *BERHASIL BUKA BANNED*\n\nNomor *+{num}* sekarang sudah tidak dibanned.',

  // ── Botmode ─────────────────────────────────────────────────
  'botmode.public_on':
    '🌍 *MODE BOT: PUBLIK*\nBot sekarang dapat diakses dan digunakan oleh semua pengguna.',
  'botmode.self_off':
    '🔏 *MODE BOT: SELF*\nBot sekarang hanya dapat digunakan oleh nomor bot/Owner itu sendiri.',
  'botmode.autoread_status_on':
    '👁️ *AUTO-READ STATUS: AKTIF (ON)*\nBot akan otomatis melihat setiap status / cerita WhatsApp yang masuk.',
  'botmode.autoread_status_off':
    '❌ *AUTO-READ STATUS: NONAKTIF (OFF)*\nFitur auto-read status dinonaktifkan.',
  'botmode.group_on': '✅ *MODE GRUP: AKTIF (ON)*\nBot sekarang merespon perintah di dalam grup.',
  'botmode.group_off':
    '❌ *MODE GRUP: NONAKTIF (OFF)*\nBot tidak akan merespon perintah di dalam grup (kecuali dari Owner).',
  'botmode.bot_on': '🌍 *MODE BOT: PUBLIK (ON)*\nBot sekarang dapat digunakan oleh semua orang.',
  'botmode.bot_off':
    '🔏 *MODE BOT: SELF (OFF)*\nBot sekarang hanya dapat digunakan oleh nomor bot/Owner itu sendiri.',
  'botmode.autoread_on':
    '✅ *AUTO-READ PESAN: AKTIF (ON)*\nBot akan otomatis menandai setiap pesan masuk sebagai sudah dibaca (centang biru).',
  'botmode.autoread_off':
    '❌ *AUTO-READ PESAN: NONAKTIF (OFF)*\nBot tidak akan otomatis membaca pesan masuk.',
  'botmode.anticall_on':
    '🛡️ *ANTI-CALL: AKTIF (ON)*\nBot akan otomatis menolak panggilan masuk dan memblokir penelepon.',
  'botmode.anticall_off': '❌ *ANTI-CALL: NONAKTIF (OFF)*\nFitur anti-call dinonaktifkan.',
  'botmode.main_bot': 'Bot Utama',
  'botmode.public_label': '🌍 Publik',
  'botmode.self_label': '🔏 Self',
  'botmode.on_label': '✅ Aktif',
  'botmode.off_label': '❌ Nonaktif',
  'botmode.status':
    '⚙️ *STATUS PENGATURAN BOT* ({ctx})\n\n• Mode Bot       : *{public_mode}*\n• Mode Grup      : *{group_mode}*\n• Auto-Read SW   : *{autoread_sw}*\n• Auto-Read CH   : *{autoread_ch}*\n• Anti-Call      : *{anticall}*\n• Whitelist Grup : *{wl_count} Grup*\n\n_Perintah Pengaturan (Khusus Owner):_\n• *.whitelist add* / *.whitelist del* / *.whitelist list*\n• *.on grup* / *.off grup*\n• *.on bot* / *.off bot*\n• *.on status* / *.off status*\n• *.on autoread* / *.off autoread*\n• *.on anticall* / *.off anticall*',
  'botmode.wl_add_no_target':
    '⚠️ Masukkan JID grup atau jalankan perintah ini langsung di dalam grup target!\n\n_Contoh: .whitelist add_ atau _.whitelist add 1203630xxx@g.us_',
  'botmode.wl_already_in': 'ℹ️ Grup ini sudah ada dalam daftar whitelist.',
  'botmode.wl_add_success':
    '✅ *GRUP DITAMBAHKAN KE WHITELIST*\n\n• Target: `{jid}`\n\n_Grup ini sekarang dapat menggunakan bot meskipun bot berada dalam mode Self._',
  'botmode.wl_del_no_target':
    '⚠️ Masukkan JID grup atau jalankan perintah ini langsung di dalam grup target!',
  'botmode.wl_not_in': 'ℹ️ Grup ini tidak ditemukan dalam daftar whitelist.',
  'botmode.wl_del_success':
    '🗑️ *GRUP DIHAPUS DARI WHITELIST*\n\n• Target: `{jid}`\n\n_Grup ini tidak lagi dapat menggunakan bot saat mode Self._',
  'botmode.wl_list_header': '📋 *DAFTAR GRUP WHITELIST*\n_(Dapat menggunakan bot saat mode Self)_',
  'botmode.wl_list_empty': '_Belum ada grup yang dimasukkan ke whitelist._',
  'botmode.wl_list_footer':
    '_Gunakan:_ \n• *.whitelist add* (di grup) untuk menambahkan\n• *.whitelist del* (di grup) untuk menghapus',

  // ── BCG ─────────────────────────────────────────────────────
  'bcg.usage':
    '📢 *BROADCAST GROUP (BCG)*\n\nFormat: *.bcg <pesan>* atau reply pesan/media dengan *.bcg*\n\n_Contoh: *.bcg Halo semua, bot sedang maintenance fitur baru!*_',
  'bcg.no_groups':
    '❌ Tidak ada grup target (seluruh grup masuk daftar blacklist atau bot belum join grup).',
  'bcg.header': '📢 *BROADCAST PENGUMUMAN*',
  'bcg.result':
    '✅ *BROADCAST GROUP SELESAI*\n\n• Total Target : *{total} Grup*\n• Berhasil Terkirim : *{success} Grup*\n• Gagal : *{failed} Grup*',

  // ── BLBCG ────────────────────────────────────────────────────
  'blbcg.list_empty': 'ℹ️ Belum ada grup yang masuk blacklist broadcast.',
  'blbcg.list_header': '🚫 *DAFTAR BLACKLIST BROADCAST GROUP* ({n})',
  'blbcg.list_row': '{i}. *{name}*\n   ➥ JID: `{jid}`',
  'blbcg.list_footer': '_Grup di atas tidak akan menerima pesan .bcg._',
  'blbcg.add_no_target':
    '⚠️ Masukkan JID grup yang valid atau jalankan perintah ini di dalam grup yang ingin di-blacklist!\n\n*Contoh:*\n• *.addblbcg* (Jalankan di grup target)\n• *.addblbcg 120363407161627482@g.us*',
  'blbcg.already_in_list': '⚠️ Grup `{jid}` sudah ada dalam daftar blacklist BCG.',
  'blbcg.add_success':
    '🚫 *GRUP DITAMBAHKAN KE BLACKLIST BCG*\n\n• Target : *{name}*\n• JID : `{jid}`\n\n_Grup ini dilewati saat Owner menjalankan broadcast .bcg._',
  'blbcg.del_no_target':
    '⚠️ Masukkan JID grup yang ingin dihapus dari blacklist!\nContoh: *.delblbcg 120363407161627482@g.us*',
  'blbcg.not_in_list': '⚠️ Grup `{jid}` tidak ada dalam daftar blacklist BCG.',
  'blbcg.del_success':
    '✅ *BERHASIL DIHAPUS DARI BLACKLIST*\n\nGrup `{jid}` sekarang akan menerima pesan .bcg kembali.',

  // ── Mutebot ──────────────────────────────────────────────────
  'mutebot.not_muted': 'ℹ️ Bot *tidak dalam kondisi mute* di chat ini.',
  'mutebot.unmuted':
    '🔊 *BOT BERHASIL DI-UNMUTE!*\n\nBot sekarang aktif kembali dan dapat merespons perintah di chat ini.',
  'mutebot.already_muted':
    'ℹ️ Bot *sudah dalam kondisi mute* di chat ini.\n\nKetik *.unmutebot* untuk mengaktifkan kembali.',
  'mutebot.muted':
    '🔇 *BOT BERHASIL DI-MUTE!*\n\nBot dinonaktifkan di chat ini dan tidak akan merespons pesan/perintah member lain.\n\n_Ketik *.unmutebot* atau *.mutebot off* untuk mengaktifkan kembali._',

  // ── Setbio ───────────────────────────────────────────────────
  'setbio.no_text':
    '⚠️ Masukkan teks Bio/About baru!\n\n*Contoh:*\n• *.setbio Hai, saya menggunakan WhatsApp.*',
  'setbio.too_long':
    '⚠️ Teks bio terlalu panjang! WhatsApp membatasi status bio maksimal 139 karakter.',
  'setbio.success': '✅ *Bio berhasil diubah menjadi:*\n"{bio}"',

  // ── Join ─────────────────────────────────────────────────────
  'join.no_link':
    '⚠️ Masukkan tautan/link undangan grup WhatsApp yang valid!\n\n*Contoh:*\n• *.join https://chat.whatsapp.com/L1234567890ABCDEF12345*',
  'join.no_support': '❌ Fitur join grup tidak didukung oleh instance client ini.',
  'join.processed': '✅ Permintaan bergabung grup telah dikirimkan / diproses.',
  'join.joined': '🎉 *BOT BERHASIL MASUK GRUP!*\n\n• Target JID : *{jid}*',
  'join.welcome':
    '👋 *Halo semuanya!*\n\nBot telah berhasil bergabung ke dalam grup.\nKetik *.menu* untuk melihat daftar fitur yang tersedia.',

  // ── Multisend ────────────────────────────────────────────────
  'multisend.usage':
    '📢 *PENGIRIMAN PESAN MULTI-NOMOR*\n\n*Cara Penggunaan:*\n1. Balas (reply) pesan teks/media yang mau dikirim dengan perintah:\n   *.{cmd}*\n   *82375888515*\n   *8558120302*\n\n2. Atau dalam satu teks:\n   *.{cmd} [08123456789, 08571234567] Pesan yang ingin dikirim*\n\n_Maksimal 20 nomor per panggilan._',
  'multisend.no_message':
    '⚠️ Masukkan teks pesan atau balas (reply) pesan/media yang ingin dikirimkan!',
  'multisend.no_valid_numbers': '⚠️ Tidak ada nomor telepon valid yang ditemukan dalam teks.',
  'multisend.too_many':
    '⚠️ Maksimal 20 nomor per pengiriman! (Terdeteksi {n} nomor unik). Silakan kurangi daftar nomor.',
  'multisend.validating':
    '🔍 Sedang memvalidasi *{n} nomor* ke server WhatsApp & mengirim pesan...',
  'multisend.validating_estimate':
    '⏱️ Estimasi selesai: ± *{sec} detik* ({n} nomor × {delay} detik jeda)',
  'multisend.validating_dupes': '🔁 Terdeteksi *{n} nomor duplikat* (otomatis digabung)',
  'multisend.progress_validate':
    '⏳ Validasi *{done}/{total}* nomor... perkiraan sisa ± *{remain} detik*',
  'multisend.progress_send':
    '📤 Terkirim *{done}/{total}* nomor... perkiraan sisa ± *{remain} detik*',
  'multisend.report_header': '📊 *LAPORAN PENGIRIMAN PESAN*',
  'multisend.report_total': '• Total Input : *{total} Nomor* ({unique} unik)',
  'multisend.report_registered': '• Terdaftar WA : *{n} Nomor*',
  'multisend.report_success': '• ✅ Berhasil Terkirim : *{n} Nomor*',
  'multisend.report_failed': '• ❌ Gagal Terkirim : *{n} Nomor*',
  'multisend.report_duplicates': '• 🔁 Duplikat Digabung : *{n} Nomor*',
  'multisend.report_duration': '• ⏱️ Durasi Proses : *{elapsed} detik* (jeda {delay} detik/nomor)',
  'multisend.report_duplicates_header': '🔁 *Nomor Duplikat (digabung jadi 1):*',
  'multisend.report_duplicates_row': '{i}. +{num} (muncul {count}x)',
  'multisend.report_unregistered_header': '⚠️ *Tidak Terdaftar di WhatsApp ({n}):*',
  'multisend.report_unregistered_row': '{i}. +{num}',

  // ── UPSW ─────────────────────────────────────────────────────
  'upsw.empty_media': '❌ Buffer media kosong.',
  'upsw.usage':
    '📢 *CARA UPLOAD STATUS WHATSAPP*\n\n• *.upsw <teks>* — Buat status teks\n• *.upsw* (Reply foto/video/VN) — Upload status media\n\n_Contoh: *.upsw Halo semua, ini status dari bot!*_',
  'upsw.success':
    '✅ *Status WhatsApp berhasil dipublikasikan!*{msg_id}\n• Terkirim ke: *{n}* penerima',
  'upsw.status_id': '\n• Status ID: {id}',

  // ── Eval / Exec ──────────────────────────────────────────────
  'eval.no_code': '⚠️ Masukkan kode JavaScript yang ingin di-eval. Contoh: *> m.chat*',
  'eval.no_bash': '⚠️ Masukkan perintah bash. Contoh: *$ ls -la*',
  'eval.bash_result': '💻 *BASH RESULT:*\n```\n{output}\n```',
  'eval.bash_error': '❌ *BASH ERROR:*\n```\n{error}\n```',
  'eval.eval_error': '❌ *EVAL ERROR:*\n```\n{error}\n```',
  'exec.no_cmd': '⚠️ Masukkan perintah terminal bash. Contoh: *.exec df -h*',
  'exec.result': '💻 *EXEC RESULT:*\n```\n{output}\n```',

  // ── Srv ──────────────────────────────────────────────────────
  'srv.server_info': '*Server Info*',
  'srv.runtime_versions': '*Runtime & Component Versions*',
  'srv.memory_usage': '*NodeJS / Runtime Memory Usage*',
  'srv.resource_metrics': '*Process Resource Metrics*',
  'srv.total_cpu_usage': '*Total CPU Usage*',
  'srv.cpu_cores': '*CPU Core Usage ({n} Core)*',
  'srv.hostname': '* Hostname: {v}',
  'srv.user': '* User: {v}',
  'srv.uid_gid': '* UID/GID: UID {uid}{euid} | GID {gid}{egid}',
  'srv.supp_groups': '* Supplementary Groups: {v}',
  'srv.tz_locale': '* Timezone / Locale: {tz} ({locale})',
  'srv.platform': '* Platform: {v}',
  'srv.os': '* OS: {v}',
  'srv.kernel': '* Kernel Build: {v}',
  'srv.glibc': '* Glibc Runtime: v{v}',
  'srv.interfaces': '* Local Interfaces: {v}',
  'srv.ram_server': '* RAM Server: {used} / {total} ({pct}% used)',
  'srv.free_ram': '* Free RAM: {v}',
  'srv.server_uptime': '* Server Uptime: {v}',
  'srv.bot_uptime': '* Bot Uptime: {v}',
  'srv.load_avg': '* Load Average (1m, 5m, 15m): {v}',
  'srv.parallelism': '* Parallelism: {v} threads',
  'srv.process_priority': '* Process Priority: {v} (Nice)',
  'srv.pid': '* PID: {pid} (PPID: {ppid})',
  'srv.engine': '* Engine: {v}',
  'srv.node_api': '* Node API Compat: v{v}',
  'srv.v8': '* V8 Engine: {v}',
  'srv.typescript': '* TypeScript: v{v} | NAPI: v{napi}',
  'srv.sqlite': '* SQLite: v{v}',
  'srv.openssl': '* OpenSSL: {v}',
  'srv.libuv': '* LibUV: v{v}',
  'srv.icu': '* ICU / Unicode: v{icu} / {unicode}',
  'srv.mem_rss': '* rss: {v}',
  'srv.mem_heap_total': '* heapTotal: {v}',
  'srv.mem_heap_used': '* heapUsed: {v}',
  'srv.mem_external': '* external: {v}',
  'srv.mem_array_buffers': '* arrayBuffers: {v}',
  'srv.mem_proc_avail': '* process available: {v}',
  'srv.mem_constrained': '* constrained memory: {v}',
  'srv.mem_heap_limit': '* heap limit: {v}',
  'srv.mem_peak': '* peak malloced: {v}',
  'srv.cpu_user_sys': '* CPU User/Sys: {user} / {sys} ms',
  'srv.max_rss': '* Max RSS: {v}',
  'srv.page_faults': '* Page Faults: minor {minor}, major {major}',
  'srv.context_switches': '* Context Switches: vol {vol}, invol {invol}',
  'srv.cpu_line': '* {model} ({speed} MHz)',
  'srv.cpu_usage_row': '  - {key}: {val}%',
  'srv.core': '* Core {i}: {model} ({speed} MHz)',

  // ── Toggle ───────────────────────────────────────────────────
  'toggle.group_admin_only':
    '⛔ Hanya Admin grup atau Owner bot yang dapat mengubah pengaturan grup ini!',
  'toggle.on': 'DIAKTIFKAN ✅',
  'toggle.off': 'DIMATIKAN ❌',
  'toggle.welcome': '👋 Pesan sambutan (welcome) berhasil *{status}*.',
  'toggle.leave': '👋 Pesan member keluar (leave) berhasil *{status}*.',
  'toggle.detect': '🔔 Notifikasi promote/demote berhasil *{status}*.',
  'toggle.antilink': '🔗 Anti-link grup berhasil *{status}*.',
  'toggle.nsfw': '🔞 Konten NSFW grup berhasil *{status}*.',

  // ── Satuan waktu ───────────────────────────────────────────
  'time.hour': '{n} jam',
  'time.minute': '{n} menit',
  'time.second': '{n} detik',
  'toggle.autoread_status_on':
    '✅ *Auto-Read Status/Story AKTIF!*\nBot akan otomatis membaca setiap status WhatsApp yang masuk.',
  'toggle.autoread_status_off': '❌ *Auto-Read Status/Story NONAKTIF!*',
  'toggle.unknown_owner':
    '⚠️ *PENGATURAN TIDAK DIKENALI*\n\n*Pilihan Tersedia (Khusus Owner):*\n• *.on grup* / *.off grup* (Mode Respon Grup)\n• *.on bot* / *.off bot* (Mode Publik / Self)\n• *.on status* / *.off status* (Auto-Read Story)\n• *.on autoread* / *.off autoread* (Auto-Read Pesan)\n• *.on anticall* / *.off anticall* (Anti-Panggilan)',
  'toggle.unknown_user':
    '⚠️ *PENGATURAN TIDAK DIKENALI*\n\nPengaturan bot hanya dapat diubah oleh Owner.',

  // ── Connection / Auth ──────────────────────────────────────

  // ── Werewolf ─────────────────────────────────────────────
  'ww.group_only': '🐺 Werewolf cuma bisa dimainin di *grup*.',
  'ww.game_exists':
    'Udah ada game/lobby di grup ini. *.ww join* buat gabung atau *.ww stop* (host) buat bubarin.',
  'ww.no_lobby': 'Belum ada lobby. Ketik *.ww start* dulu.',
  'ww.no_lobby_bare': 'Belum ada lobby.',
  'ww.no_game': 'Belum ada game di grup ini.',
  'ww.no_game_alt': 'Gak ada game di grup ini.',
  'ww.role_sent': 'Role telah dikirim ke DM.',
  'ww.host_only_begin': 'Cuma host yang bisa mulai game.',
  'ww.host_only_stop': 'Cuma host yang bisa bubarin game.',
  'ww.game_running': 'Game udah jalan.',
  'ww.bot_not_admin':
    '⛔ *BOT HARUS MENJADI ADMIN GRUP!*\n\nUntuk bermain game Werewolf, bot wajib dijadikan *Admin grup* terlebih dahulu agar bot dapat mengatur giliran malam/siang serta mengawasi pemain yang gugur.',

  // ── setname ──────────────────────────────────────────────
  'setname.no_text':
    '⚠️ Masukkan nama tampilan (pushName) baru!\n\n*Contoh:*\n• *.setname Nama Saya*',
  'setname.too_long': '⚠️ Nama tampilan terlalu panjang! Maksimal 25 karakter.',
  'setname.success': '✅ *Nama tampilan berhasil diubah menjadi:* *{name}*',

  // ── setpp ────────────────────────────────────────────────
  'setpp.deleted': '✅ *Foto profil berhasil dihapus!* (Kembali ke avatar default).',
  'setpp.no_image':
    '⚠️ Balas/reply atau kirim foto dengan perintah *.setpp* untuk mengganti foto profil.',
  'setpp.empty_buffer': '❌ Gagal memuat buffer gambar media.',
  'setpp.success': '✅ *Foto profil berhasil diperbarui!*{pic_id}',
  'setpp.pic_id_suffix': '\n• Picture ID: {id}',

  // ── getprofile ───────────────────────────────────────────
  'getprofile.no_pp':
    'ℹ️ Pengguna *+{phone}* tidak memiliki foto profil atau menyembunyikannya (privasi).',
  'getprofile.pp_caption': '📸 *Foto Profil WhatsApp:*\n• User: @{phone}',
  'getprofile.no_bio': 'ℹ️ Bio / Tentang untuk *+{phone}* tidak tersedia atau disetel ke privasi.',
  'getprofile.bio_result': '📝 *STATUS / BIO WHATSAPP*\n\n• Nomor : *+{phone}*\n• Bio   : "{bio}"',

  // ── owner.js contact ─────────────────────────────────────
  'owner.not_configured': '⚠️ Nomor owner belum dikonfigurasi di file .env',
  'owner.contact_fallback': '👤 *Kontak Owner:* wa.me/{num}',

  // ── Error handler / guard / misc ─────────────────────────
  'error.generic': '⚠️ Terjadi kendala saat memproses permintaan. Silakan coba lagi nanti ya!',
  'error.private_only': '🔒 Perintah ini hanya dapat digunakan di chat pribadi (DM/PC)!',
  'error.report_header': '🚨 *LAPORAN ERROR SISTEM*\n\n',
  'error.report_command': '📌 *Perintah:* {cmd}\n',
  'error.report_sender': '👤 *Pengirim:* {name} (+{num})\n',
  'error.report_chat': '👥 *Chat:* {chat}\n',
  'error.report_time': '🕒 *Waktu:* {time} WIB\n\n',
  'error.report_error': '⚠️ *Error:*\n{msg}',
  'error.report_stack': '\n\n📋 *Stack:*\n```\n{stack}\n```',
  'error.upload_failed': '⚠️ Gagal mengunggah media ke WhatsApp (status: {code}).',
  'error.upload_too_large': '⚠️ Media terlalu besar untuk dikirim ke WhatsApp (status: {code}).',
  'guard.banned_info': '🚫 *AKUN DIBANNED!*\n\nAkun Anda sedang dalam status banned.',
  'guard.banned_expiry':
    '\n⏳ *Sisa Hukuman:* {days} Hari lagi (hingga {date}).\nAkun akan otomatis dibuka setelah masa banned selesai.',
  'guard.banned_contact': '\n\nSilakan hubungi Owner bot untuk informasi pembukaan status banned.',
  'anticall.warn':
    '⚠️ *ANTI-CALL AKTIF!*\n\nMaaf, bot tidak menerima panggilan telepon ataupun video.\n{tambah}\n\nSetelah masa banned selesai, akun Anda akan otomatis di-unban oleh sistem.',
  'anticall.extra_repeat':
    '⚠️ Anda menelepon lagi saat status banned masih aktif! Hukuman banned ditambah *+30 Hari* lagi (Total sisa: *{total} Hari* hingga *{date}*).',
  'anticall.extra_first': 'Akun Anda otomatis di-banned selama *30 Hari* (hingga *{date}*).',

  // ── Werewolf: UI ─────────────────────────────────────────
  'ww.help':
    '🐺 ✦ ━━ *WEREWOLF* ━━ ✦ 🐺\n\n*.ww start* — buka lobby baru (kamu jadi host)\n*.ww join* — gabung lobby\n*.ww leave* — keluar lobby\n*.ww players* — daftar pemain\n*.ww begin* — (host) mulai game\n*.ww stop* — (host) bubarin game\n*.ww roles* — penjelasan semua role & kubu\n*.ww myrole* — kirim ulang role kamu lewat DM\n\nMinimal {min} pemain, maksimal {max}.\nAksi malam lewat *tombol di DM bot*, sidang siang lewat *tombol di grup*.',
  'ww.roles_header': '📖 ✦ ━━ *DAFTAR ROLE* ━━ ✦ 📖\n\n',
  'ww.roles_team': '{emoji} *{name}*\n_{goal}_\n\n{list}\n\n',
  'ww.roles_divider': '━━━━━━━━━━━━━━━━━━\n\n',
  'ww.roles_footer':
    '_Penyihir baru muncul mulai 6 pemain. Peramal melihat Penyihir sebagai warga biasa._',
  'ww.lobby_text':
    '🌑 ✦ ━━ *LOBBY DESA KELAM* ━━ ✦ 🌑\n\n_Kabut mulai turun. Siapa yang berani memasuki desa itu?_\n\n👑 Host: {host}\nTekan tombol *Gabung* buat ikutan (min {min} pemain).\nKalo udah cukup, host bisa mulai game.\n\nPemain ({count}/{min}):\n{players}',
  'ww.join_text':
    '🕯️ *{name}* melangkah masuk ke desa...\n\nPemain ({count}/{min}):\n{players}{ready_notice}',
  'ww.leave_text': '👣 *{name}* kabur meninggalkan desa.\n\nPemain ({count}/{min}):\n{players}',
  'ww.players_text': '🐺 *Pemain ({count})* — fase: {phase}\n\n{rows}',
  'ww.kurang_text': 'Pemain kurang. Butuh minimal {min}, sekarang baru {count}.',
  'ww.stop_text': '🛑 _Kabut menghilang. Desa itu kembali sunyi..._\nGame Werewolf dibubarin.',
  'ww.ready_notice':
    '\n\n✅ *Pemain sudah mencukupi ({count} pemain)!* Host (@{host}) silakan tekan Mulai Game.',
  'ww.btn_join': '🕯️ Gabung (.ww join)',
  'ww.btn_begin': '⚔️ Mulai (.ww begin)',
  'ww.btn_roles': '📜 Roles (.ww roles)',
  'ww.btn_role_list': '📖 Daftar Role (.ww roles)',
  'ww.btn_leave': '👣 Keluar (.ww leave)',
  'ww.btn_myrole': '📩 Cek Role Saya',
  'ww.btn_start': '🐺 Buka Lobby (.ww start)',
  'ww.btn_new_lobby': '🐺 Buka Lobby Baru',
  'ww.btn_menu': '🌑 Buka Lobby (.ww start)',
  'ww.btn_info': '📖 Info Werewolf',
  'ww.bt_lobby': 'Werewolf • Lobby',
  'ww.bt_players': 'Werewolf • Pemain',
  'ww.bt_roles': 'Werewolf • Roles',
  'ww.bt_needs_players': 'Werewolf • Butuh Pemain',
  'ww.bt_admin_needed': 'Werewolf • Perlu Admin',
  'ww.bt_done': 'Werewolf • Selesai',
  'ww.bt_menu': 'Werewolf • Menu',
  'ww.bt_action': '🐺 Werewolf • {time}',
  'ww.bt_day_trial': '🐺 Werewolf • Sidang Warga',
  'ww.day_trial_text':
    '⚖️ ✦ ━━ *SIDANG WARGA — HARI {day}* ━━ ✦ ⚖️\n\n_Lonceng balai desa berdentang. Warga berkumpul di alun-alun, saling menatap curiga. Seseorang di antara kalian menyembunyikan taring di balik senyum. Tali gantungan sudah disiapkan..._\n\n{line}\n🕯️ *Masih bernapas ({alive}):*\n{list}\n{line}\n\nDiskusi, tuduh, bela diri — lalu *tap nama yang kalian curigai*.\nBoleh ganti pilihan selama waktu belum habis. Yang sudah tewas tak berhak memilih.\n⏳ _{time}_',

  // ── Werewolf: engine messages ────────────────────────────
  'ww.choice_final': '🔒 Pilihanmu sudah final, gak bisa diganti.',
  'ww.choice_expired': '⌛ Waktu aksi sudah habis.',
  'ww.choice_locked': '✅ Pilihanmu terkunci: *{name}*\n_Tunggu fajar tiba..._',
  'ww.not_participant': '🚫 Kamu bukan peserta game ini, cukup menonton ya.',
  'ww.dead_cant_vote':
    '💀 *Arwah tak bisa memilih.*\n_Kamu sudah tewas — cukup saksikan dari alam sana._',
  'ww.vote_closed': '⌛ Sidang sudah ditutup.',
  'ww.err_game_running': 'Game udah jalan, gak bisa join.',
  'ww.err_already_joined': 'Kamu udah join.',
  'ww.err_lobby_full': 'Lobby penuh (maks {max} pemain).',
  'ww.err_cannot_leave': 'Game udah jalan, gak bisa keluar.',
  'ww.err_not_joined': 'Kamu belum join.',
  'ww.err_host_leave': 'Host gak bisa keluar, pake .ww stop kalo mau bubarin.',
  'ww.err_not_player': 'Kamu bukan peserta game ini.',
  'ww.err_not_started': 'Game belum dimulai.',
  'ww.err_dm_failed': 'Gagal kirim DM ke kamu.',
  'ww.err_min_players': 'Minimal {min} pemain buat mulai.',
  'ww.err_dm_role_failed':
    'Bot gagal ngirim DM role ke: *{names}*.\nPastikan nomornya valid & gak ngeblok bot, lalu coba *.ww begin* lagi.',

  // ── Quick-reply buttons (shared) ────────────────────────
  'btn.menu': '📖 Menu Bot',
  'btn.profile': '📊 Cek Profil',
  'btn.leaderboard': '🏆 Leaderboard',
  'btn.claim': '🎁 Klaim Harian',
  'btn.all_menu': '📖 Semua Menu',
  'btn.ping': '⚡ Ping Status',
  'btn.title_claim': 'AMBATRON • Daily Claim',
  'btn.title_menu': 'AMBATRON • Menu Utama',

  // ── Sticker audio ───────────────────────────────────────
  'sticker_audio.media_received':
    'Media diterima. Sekarang kirim atau balas audio/VN dalam 2 menit untuk membuat stiker bersuara.',

  // ── Jadibot (tambahan) ──────────────────────────────────
  'jadibot.connected':
    '🎉 *JADIBOT BERHASIL TERHUBUNG!*\n\n• Nomor: *+{num}*\n• Nama: *{name}*\n• Sesi: *{session}*\n• Status: *Aktif & Online*\n\n_Sub-bot sudah siap menerima perintah langsung dari chat/grup._',
  'jadibot.pairing_code':
    '🔑 *KODE PAIRING JADIBOT*\n\nNomor: *+{num}*\nKode: *{code}*\n\n*Cara Menggunakan:*\n1. Buka WhatsApp di HP target\n2. Titik 3 / Pengaturan → Perangkat Tertaut\n3. Tautkan Perangkat → *Tautkan dengan nomor telepon saja*\n4. Masukkan kode di atas\n\n_Waktu Anda 30 detik sebelum kode kedaluwarsa._',
  'jadibot.session_active':
    '✅ Sesi jadibot untuk nomor *+{num}* sudah aktif.\nKetik *.stopjadibot {num}* untuk mematikan.',
  'jadibot.pairing_timeout':
    '❌ Waktu pairing/scan untuk *+{num}* telah habis (30 detik). Sesi dibatalkan.',

  // ── Werewolf: engine narasi ────────────────────────────
  'ww.team_warga': 'KUBU WARGA',
  'ww.team_wolf': 'KUBU WEREWOLF',
  'ww.goal_warga': 'Temukan & habisi SEMUA Werewolf sebelum desa binasa.',
  'ww.goal_wolf':
    'Habisi warga satu per satu sampai jumlah kubu Werewolf ≥ jumlah warga yang hidup.',

  'ww.role_werewolf_name': 'Werewolf',
  'ww.role_werewolf_desc':
    'Di siang hari kau wajah ramah di antara warga. Di malam hari... kau lapar.\n\n🌙 *Aksi malam:* pilih 1 korban untuk diterkam bersama kawanan.\n🎯 *Menang:* jumlah kubu Werewolf ≥ jumlah warga hidup.',
  'ww.role_sorcerer_name': 'Penyihir (Sorcerer)',
  'ww.role_sorcerer_desc':
    'Manusia biasa yang menjual jiwanya pada kegelapan. Kau setia pada kawanan, meski taring tak pernah tumbuh di mulutmu.\n\n🌙 *Aksi malam:* menerawang 1 orang untuk tahu apakah dia si *Peramal*. Kau TIDAK ikut memangsa.\n🕶️ Di mata Peramal, kau tampak seperti warga biasa.\n🎯 *Menang:* bersama kubu Werewolf.',
  'ww.role_seer_name': 'Peramal (Seer)',
  'ww.role_seer_desc':
    'Bola kristalmu menembus topeng manusia. Tak ada kebohongan yang bertahan di hadapan penglihatanmu.\n\n🌙 *Aksi malam:* intip 1 orang — apakah dia Werewolf atau bukan.\n⚠️ Penyihir akan tampak seperti warga biasa di matamu.\n🎯 *Menang:* bersama kubu Warga.',
  'ww.role_doctor_name': 'Dokter (Tabib)',
  'ww.role_doctor_desc':
    'Ramuan dan tanganmu adalah satu-satunya penghalang antara warga dan maut.\n\n🌙 *Aksi malam:* lindungi 1 orang (boleh dirimu sendiri) dari terkaman Werewolf.\n🎯 *Menang:* bersama kubu Warga.',
  'ww.role_hunter_name': 'Pemburu (Hunter)',
  'ww.role_hunter_desc':
    'Busurmu tak pernah lepas dari punggung. Bahkan di detik terakhir, kau tak akan mati sendirian.\n\n💀 *Saat kau tewas* (diterkam / digantung): kau bisa menembak 1 orang untuk dibawa mati bersamamu.\n🎯 *Menang:* bersama kubu Warga.',
  'ww.role_villager_name': 'Warga (Villager)',
  'ww.role_villager_desc':
    'Tak ada kekuatan, tak ada rahasia — hanya nalar, firasat, dan keberanian menunjuk si pembohong.\n\n🗳️ *Senjatamu:* diskusi & voting di siang hari.\n🎯 *Menang:* bersama kubu Warga.',

  'ww.role_card_header':
    '{line}\n{emoji} *KAMU ADALAH: {name}*\n{line}\n\n{team_emoji} *{team_name}*\n_{goal}_\n\n{desc}',
  'ww.role_card_mates': '\n\n🩸 *Kawananmu:*\n{mates}',
  'ww.role_card_solo': '(kau bergerak sendirian)',
  'ww.role_card_civ': '\n\n_Kau tak tahu siapa yang bisa dipercaya. Curigai semua orang._',
  'ww.fallback_name': 'pemain',
  'ww.role_count': '{emoji} {name}: {n}\n',

  'ww.night_intro_1':
    '🌙 ✦ ━━ *MALAM {n}* ━━ ✦ 🌙\n\n_Lonceng gereja berdentang dua belas kali. Satu per satu lampu padam, pintu dikunci rapat dari dalam..._\n_Namun kunci tak pernah cukup menahan sesuatu yang lahir dari kegelapan._',
  'ww.night_intro_2':
    '🌑 ✦ ━━ *MALAM {n}* ━━ ✦ 🌑\n\n_Bulan tertutup awan pekat. Anjing-anjing berhenti menggonggong — seakan mereka tahu, ada yang lebih buas berkeliaran di luar sana._',
  'ww.night_intro_3':
    '🌒 ✦ ━━ *MALAM {n}* ━━ ✦ 🌒\n\n_Kabut turun menyapu jalan desa. Di kejauhan, sebuah lolongan panjang menyayat malam... lalu senyap._',
  'ww.night_intro_4':
    '🕯️ ✦ ━━ *MALAM {n}* ━━ ✦ 🕯️\n\n_Lilin terakhir mati ditiup angin. Di balik gorden, ada mata yang mengintai. Di balik pintu, ada napas yang tertahan._',
  'ww.dawn_intro_1':
    '🌅 ✦ ━━ *FAJAR HARI {n}* ━━ ✦ 🌅\n\n_Cahaya pucat merayap lewat celah jendela. Warga keluar satu per satu, saling menghitung kepala dengan mata was-was..._',
  'ww.dawn_intro_2':
    '🌄 ✦ ━━ *FAJAR HARI {n}* ━━ ✦ 🌄\n\n_Ayam berkokok — tapi tak ada satu pun yang berani bersorak menyambut pagi._',
  'ww.dawn_intro_3':
    '🌫️ ✦ ━━ *FAJAR HARI {n}* ━━ ✦ 🌫️\n\n_Kabut belum pergi. Di alun-alun, warga berkumpul dengan wajah pucat. Semua tahu: malam tadi ada yang tak selamat... atau justru sebaliknya._',
  'ww.wolf_kill_1':
    '💀 *{n}* ditemukan tak bernyawa di depan pintunya — tubuhnya tercabik cakar, jejak lumpur berbentuk telapak buas mengarah ke hutan.',
  'ww.wolf_kill_2':
    '💀 Jeritan itu datang dari rumah *{n}*. Saat warga mendobrak masuk, hanya dinding berlumur merah yang menyambut mereka.',
  'ww.wolf_kill_3':
    '💀 Pintu rumah *{n}* terbuka lebar diterpa angin. Di dalam... sunyi yang terlalu rapi, dan darah yang belum kering.',
  'ww.wolf_kill_4':
    '💀 *{n}* ditemukan di tepi hutan, mata terbelalak menatap langit — seolah melihat sesuatu yang tak seharusnya dilihat manusia.',
  'ww.quiet_night_1':
    '_Malam ini terlalu sunyi. Tak ada jeritan, tak ada darah._\n_Justru itu yang paling menakutkan... apa yang sedang mereka rencanakan?_ 🕊️',
  'ww.quiet_night_2':
    '_Semua bangun dengan selamat. Tapi tak ada yang tersenyum — mereka tahu, kegelapan hanya sedang menahan napas._ 🕊️',
  'ww.doctor_save_1':
    '_Cakar menggores pintu seseorang tengah malam — namun ramuan sang Tabib menahan maut di ambang pintu._\n💉 *Seseorang diserang, tapi selamat!* Tak ada korban malam ini.',
  'ww.doctor_save_2':
    '_Sesuatu mengendus di depan sebuah rumah, siap menerkam... lalu mundur. Ada tangan penyembuh yang berjaga semalaman._\n💉 *Serangan digagalkan!* Tak ada korban malam ini.',
  'ww.execution_1':
    '⚖️ Tali gantungan mengencang. *{n}* menjerit membela diri hingga napas terakhir — lalu diam selamanya.',
  'ww.execution_2':
    '🔥 Obor dilempar ke tumpukan kayu. *{n}* terikat di tiang, bersumpah tak bersalah sementara api melahap segalanya.',
  'ww.execution_3':
    '⚖️ Massa yang murka menyeret *{n}* ke alun-alun. Tak ada ampun, tak ada pembelaan... hanya keheningan setelahnya.',
  'ww.tie_text_1':
    '_Suara terpecah. Warga saling berteriak, saling tuding — tak ada yang berani menarik tali._\n⚖️ *Tak ada eksekusi hari ini.* Di antara kerumunan, sebuah bayangan tersenyum tipis.',
  'ww.tie_text_2':
    '_Alun-alun riuh oleh tuduhan yang saling bertabrakan. Tak ada mayoritas, tak ada keputusan._\n⚖️ *Tak ada yang digantung hari ini.* Matahari mulai turun... dan malam menanti.',
  'ww.no_vote_text_1':
    '_Warga hanya saling menatap dalam bisu — terlalu takut menunjuk, terlalu takut salah._\n⚖️ *Tak ada yang dieksekusi.* Ketakutan itu sendiri sudah menjadi kemenangan bagi kegelapan.',

  'ww.lobby_timeout':
    '⏳ *LOBBY WEREWOLF DIBATALKAN!*\n\nWaktu tunggu 3 menit telah habis dan pemain yang terkumpul ({size}/{min}) belum mencukupi batas minimum 5 pemain.\nSesi game telah dibersihkan.',
  'ww.time_up': '⌛ _Waktumu habis. Kesempatan itu lenyap ditelan gelap..._',
  'ww.reminder': '⏳ *{time} lagi!* Segera tentukan pilihanmu.',
  'ww.dm_action_failed': '⚠️ Bot gagal mengirim DM aksi ke *{name}*. Aksinya dilewati.',
  'ww.game_error': '⚠️ Game berhenti karena error: {msg}',
  'ww.intro_text':
    '🩸 ✦ ━━ *DESA KELAM* ━━ ✦ 🩸\n\n_Kabut pekat menelan sebuah desa terpencil. Tiga malam terakhir, lolongan terdengar dari hutan. Pagi ini, warga menemukan jejak cakar di depan pintu — dan bau darah yang belum kering._\n\n*Salah satu dari kalian... bukan manusia.*\n\n{line}\n🟢 *KUBU WARGA* — {warga_goal}\n{warga_list}\n🔴 *KUBU WEREWOLF* — {wolf_goal}\n{wolf_list}{line}\n\n📩 Kartu peran sudah dikirim lewat DM. Lupa role? Ketik *.ww myrole*.\n_Malam pertama sebentar lagi tiba..._',
  'ww.night_prompt': '🕯️ Yang punya aksi malam ini, cek DM bot. _(maks {time})_',
  'ww.prompt_wolf': '🐺 *Malam ini kawananmu lapar.*\nPilih korban yang akan diterkam:',
  'ww.prompt_seer': '🔮 *Bola kristalmu berpendar.*\nSiapa yang ingin kau intip identitasnya?',
  'ww.prompt_doctor': '💉 *Tas obatmu sudah siap.*\nSiapa yang akan kau lindungi malam ini?',
  'ww.prompt_sorcerer':
    '🧙 *Mantra terlarang berbisik di telingamu.*\nSiapa yang ingin kau terawang — apakah dia si Peramal?',
  'ww.prompt_hunter': '🏹 *Napas terakhirmu.*\nBidik 1 orang untuk dibawa mati bersamamu:',
  'ww.seer_wolf':
    '🔮 _Kabut di bola kristalmu memerah..._\n*{name}* adalah 🐺 *WEREWOLF!*\n_Simpan ini baik-baik. Kebenaran yang kau bawa bisa menyelamatkan desa — atau membunuhmu._',
  'ww.seer_civ':
    '🔮 _Bola kristalmu jernih._\n*{name}* 🟢 *bukan Werewolf.*\n_(Tapi ingat, ada yang bisa menyamar sebagai manusia biasa...)_',
  'ww.sorcerer_seer':
    '🧙 _Mantramu bergema..._\n*{name}* adalah 🔮 *PERAMAL!*\n_Beritahu kawananmu — dia harus dibungkam sebelum kebenaran terbongkar._',
  'ww.sorcerer_not': '🧙 _Mantramu menyentuh kehampaan._\n*{name}* bukan Peramal.',
  'ww.reveal':
    '🪦 _Jasad diperiksa... identitas sejatinya terungkap:_\n{emoji} *{name}* — {team_emoji} {team_name}',
  'ww.reveal_wolf': '\n\n🐺 _Lolongan terakhir menggema — warga tidak salah menuduh!_',
  'ww.reveal_civ':
    '\n\n🩸 _Darah tak berdosa tertumpah. Tangan kalian kini ternoda... dan si pemangsa masih berkeliaran._',
  'ww.you_died':
    '💀 *KAMU TELAH TEWAS.*\n_Rohmu melayang di atas desa, menyaksikan segalanya dalam sunyi._\n\n🚫 Sebagai arwah, kamu *tidak bisa* voting, memilih aksi, atau membocorkan info apa pun ke pemain yang masih hidup — jangan bahas game di grup ya.\n👁️ Kamu tetap boleh menonton sampai akhir.',
  'ww.hunter_breath':
    '🏹 _Dengan napas terakhir, *{name}* meraih busurnya. Sang Pemburu tak akan pergi sendirian..._',
  'ww.arrow_hit':
    '🏹 _Anak panah melesat membelah kabut!_ *{name}* tumbang, tertembus panah terakhir Sang Pemburu.',
  'ww.missed_arrow':
    '🏹 _Tangan yang gemetar itu tak sempat melepas anak panah. Busur jatuh ke tanah, sunyi._',
  'ww.vote_warning':
    '⏳ _Bayangan memanjang di alun-alun..._ *20 detik lagi* sebelum palu diketuk!',
  'ww.vote_row': '• {name}: {n} suara',
  'ww.vote_summary': '📜 *Suara warga:*\n{summary}',
  'ww.end_warga':
    '🌅 ✦ ━━ *FAJAR TERAKHIR* ━━ ✦ 🌅\n\n_Matahari terbit tanpa lolongan. Kabut perlahan sirna, menyingkap desa yang porak-poranda namun bebas dari kutukan._\n\n🟢 *KUBU WARGA MENANG!* Semua Werewolf telah ditumpas.',
  'ww.end_wolf':
    '🌑 ✦ ━━ *KEGELAPAN MENANG* ━━ ✦ 🌑\n\n_Lolongan bersahutan tanpa perlawanan. Lampu terakhir di desa itu padam, dan tak ada yang tersisa untuk melawan._\n\n🔴 *KUBU WEREWOLF MENANG!* Desa kini milik mereka.',
  'ww.end_result':
    '{ending}\n\n{line}\n*Identitas sejati:*\n\n🟢 *Kubu Warga*\n{warga}\n\n🔴 *Kubu Werewolf*\n{wolf}\n{line}\n\nGG semua! Main lagi? Ketik *.ww start*',
  'ww.resumed': '🐺 _Bot baru saja terhubung kembali. Melanjutkan sesi Werewolf..._',
  'ww.fmt_sec': '{n} detik',

  // ── Common ───────────────────────────────────────────────
  'common.user': 'Pengguna',
  'common.owner_card': 'Owner AMBATRON',

  // ── Guard / banned ───────────────────────────────────────
  'guard.unban_notice':
    '✅ *STATUS BANNED BERAKHIR!*\n\nMasa hukuman banned Anda telah selesai. Akun Anda telah dibuka kembali dan dapat menggunakan fitur bot seperti semula.\n\n⚠️ *Peringatan:* Harap patuhi aturan bot dan jangan melakukan panggilan suara maupun video ke bot agar tidak terkena banned kembali.',

  // ── Sticker audio ────────────────────────────────────────
  'sticker_audio.help':
    '⚠️ Kirim/balas foto atau video dengan *{cmd}*, lalu kirim/balas audio/VN saat diminta. Video dengan audio akan diproses langsung.',
  'sticker_audio.need_visual':
    '⚠️ Kirim/balas foto atau video dengan *{cmd}* terlebih dahulu, lalu kirim audio/VN.',

  // ── Default grup (event welcome/leave/promote/demote) ────
  'common.group_default': 'Grup WhatsApp',
  'group.default_welcome':
    'Hai kak @user 👋\nSelamat datang di *@subject*!\nSemoga betah dan patuhi peraturan grup ya 🤝\n\n*Deskripsi Grup:*\n@desc',
  'group.default_leave': 'Selamat tinggal kak @user 👋\nSemoga harimu menyenangkan di luar sana!',
  'group.default_promote':
    '🎉 *Promote Terdeteksi*\nSelamat kepada @user yang telah diangkat menjadi Admin grup *@subject*! 🫡',
  'group.default_demote':
    '📉 *Demote Terdeteksi*\nJabatan admin @user telah diturunkan menjadi Member biasa di *@subject*.',

  // ── Fallback nilai kecil yang tampil ke user ─────────────
  'afk.no_reason': 'Tanpa alasan',
  'waifu.nsfw_yes': 'Ya 🔞',
  'waifu.nsfw_no': 'Tidak (SFW) ✅',
  'exec.no_output': 'Selesai (tanpa output)',
  'exec.error_occurred': 'Terjadi error.',

  // ── Level up & QR jadibot ────────────────────────────────
  'levelup.message':
    '🆙 *LEVEL UP!* 🆙\n\nSelamat *@{num}*, kamu naik ke *Level {level}*!\n⚡ Total EXP: *{exp} EXP*',
  'jadibot.qr_caption':
    '📱 *QR SCAN JADIBOT*\n\nSilakan scan QR di atas melalui WhatsApp > Perangkat Tertaut.\n_QR berlaku selama 30 detik._',
  'hidetag.everyone_header': '📢 *@everyone*',
  // ── Spotify errors ───────────────────────────────────────
  'spotify.err_empty_query': 'Query pencarian tidak boleh kosong.',
  'spotify.err_empty_url': 'URL Spotify tidak boleh kosong.',
  'spotify.err_track_not_found': 'Track Spotify tidak ditemukan.',
  'spotify.err_no_video_id': 'Video ID tidak ditemukan.',
  'spotify.err_no_download_url': 'URL download tidak ditemukan.',
  'spotify.err_empty_input': 'Masukkan judul lagu atau link Spotify.',
  'spotify.err_song_not_found': 'Lagu "{q}" tidak ditemukan di Spotify.',
  'spotify.err_invalid_url': 'URL Spotify tidak valid pada hasil pencarian.',
  // ── Sticker audio errors ─────────────────────────────────
  'sticker_audio.err_opus_fail': 'Konversi audio ke Opus gagal.',
  'sticker_audio.err_audio_download': 'Audio tidak berhasil diunduh.',
  'sticker_audio.err_media_download': 'Media gambar/video tidak berhasil diunduh.',
  // ── Member action errors ─────────────────────────────────
  'member.err_add_failed': 'Gagal menambahkan +{n} (WhatsApp status code: {code})',
  'member.err_kick_failed': 'Gagal mengeluarkan +{n} (WhatsApp status: {code})',
  'member.err_promote_failed': 'Gagal menaikkan +{n} (WhatsApp status: {code})',
  'member.err_demote_failed': 'Gagal menurunkan +{n} (WhatsApp status: {code})',
  // ── Cobalt errors ────────────────────────────────────────
  'downloader.cobalt_api_error': 'Cobalt: {code}{svc}',
  'downloader.cobalt_no_url': 'Cobalt tidak mengembalikan URL file.',
  'downloader.cobalt_no_media': 'Tidak ada media pada link ini.',
  'downloader.cobalt_caption': '✅ *{name}*',
  // ── Media stream / TikTok errors ─────────────────────────
  'error.media_stream_empty': 'Media stream kosong (0 bytes dari server provider).',
  // ── Database adapter config ──────────────────────────────
  'database.err_unsupported': 'DB_DRIVER={driver} belum didukung. Pakai sqlite.',

  // ── Lang command ─────────────────────────────────────────
  'lang.current': '🌐 Bahasa aktifmu sekarang: *{lang}*',
  'lang.changed': '✅ Bahasamu berhasil diganti ke *{lang}*.',
  'lang.not_found': '❌ Locale *{lang}* tidak tersedia.\nLocale yang ada: {list}',
  'lang.global_changed': '✅ Bahasa global bot diganti ke *{lang}* oleh owner.',
  'lang.list': '🌐 *Locale tersedia:*\n{list}\n\nGunakan: *.lang [kode]*',
  'lang.reset': '✅ Bahasa personalmu direset ke default global.',

  // ── API client ─────────────────────────────────────────────
  'api.err_timeout': 'Layanan [{api}] timeout. Server sedang sibuk.',
  'api.err_auth': 'API Key [{api}] tidak valid atau kuota habis.',
  'api.err_not_found': 'Endpoint atau data tidak ditemukan pada [{api}].',
  'api.err_server': 'Server penyedia [{api}] sedang gangguan sementara.',
  'api.err_request': 'Gagal request ke [{api}].',

  // ── DOI / arXiv downloader ──────────────────────────────────
  'doi.no_input':
    '⚠️ Masukkan DOI atau arXiv ID.\n\n*Contoh:*\n• *{prefix}{cmd} 10.1038/nature14539*\n• *{prefix}{cmd} https://arxiv.org/abs/1706.03762*',
  'doi.invalid': '⚠️ Bukan DOI/arXiv ID yang valid: *{input}*',
  'doi.not_found': '❌ *{doi}* tidak ditemukan di OpenAlex maupun sci-hub.',
  'doi.no_pdf': '❌ PDF tidak tersedia untuk *{doi}*.\n\n🔗 {link}',
  'doi.download_failed': '❌ Gagal mengunduh PDF dari *{source}*.',
  'doi.too_large': '❌ PDF terlalu besar (maks {max} MB).',
  'doi.not_pdf': '❌ Sumber tidak mengembalikan file PDF (kemungkinan captcha atau redirect).',
  'doi.caption':
    '📄 *{title}*\n\n• *ID:* `{id}`\n• *Tahun:* {year}\n{authors}• *Sumber:* {source}\n• *Tautan:* {link}',
  'doi.authors': '• *Penulis:* {authors}\n',
  'waifu.stats':
    '📊 *Statistik Waifu.imnb.cn*\n• *Gambar:* {totalImages}\n• *Tag:* {totalTags}\n• *Permintaan:* {totalRequests}\n• *Pengguna:* {totalUsers}',
  'waifu.feed_header': '📰 *Gambar Waifu Terbaru* ({n})',

  // ── ISBN / Open Library ─────────────────────────────────────
  'isbn.invalid': '⚠️ Masukkan ISBN yang valid.\n\n*Contoh:*\n• *{prefix}{cmd} 9780140328721*',
  'isbn.not_found': '❌ Buku dengan ISBN *{isbn}* tidak ditemukan di Open Library.',
  'isbn.fetch_failed': '⚠️ Gagal menghubungi Open Library. Coba lagi nanti.',
  'isbn.caption':
    '📚 *{title}*\n\n• *Penulis:* {authors}\n• *Tahun:* {year}\n• *Penerbit:* {publisher}\n• *ISBN:* `{isbn}`\n• *Tautan:* {link}',
  'isbn.dl_not_found': '❌ Tidak ada file PDF/EPUB untuk ISBN *{isbn}* di Libgen.',
  'isbn.dl_failed': '⚠️ Gagal mengunduh dari Libgen. Coba lagi nanti.',
  'isbn.dl_too_large': '⚠️ File terlalu besar (maks {max} MB).',
  'isbn.dl_caption':
    '📚 *{title}*\n\n• *Penulis:* {authors}\n• *Tahun:* {year}\n• *Penerbit:* {publisher}\n• *Format:* {ext}\n• *Ukuran:* {size} MB\n• *ISBN:* `{isbn}`\n• *Sumber:* Libgen',

  // ── Update / Restart / Reload (owner) ───────────────────────
  'update.checking': '🔍 Mengecek update dari origin…',
  'update.running': '⬇️ Menarik update dari origin…',
  'update.no_git': '❌ Folder ini bukan git checkout — update tidak bisa dilakukan.',
  'update.no_remote': '❌ Remote *origin* tidak ditemukan. Tambahkan dulu sebelum update.',
  'update.detached': '❌ HEAD dalam keadaan detached. Pindah ke branch dulu (*git switch main*).',
  'update.dirty':
    '⚠️ Ada *{n}* file yang belum di-commit. Commit atau stash dulu supaya update tidak menimpa kerjaanmu.',
  'update.diverged':
    '⚠️ Branch *{branch}* punya *{n}* commit lokal yang tidak ada di origin. Selesaikan dulu (push/rebase), lalu update lagi.',
  'update.fetch_failed': '❌ Gagal fetch dari origin:\n```\n{error}\n```',
  'update.up_to_date': '✅ Sudah versi terbaru.\n• Branch: *{branch}*\n• HEAD: `{head}`',
  'update.pull_failed': '❌ Fast-forward gagal:\n```\n{error}\n```',
  'update.install_failed':
    '❌ *bun install* gagal di commit `{to}`. Kode dikembalikan ke `{from}`.\n```\n{error}\n```',
  'update.verify_failed':
    '❌ Kode baru gagal verifikasi (`bun build`) di `{to}`. Dikembalikan ke `{from}` — bot tetap jalan dengan versi lama.{deps}\n```\n{error}\n```',
  'update.deps_stale':
    '\n⚠️ `node_modules` masih mengikuti lockfile baru — jalankan `bun install` manual.',
  'update.rolled_back': ' ↩️ rollback',
  'update.install_ran': 'dijalankan (lockfile berubah)',
  'update.install_skipped': 'tidak perlu (lockfile tetap)',
  'update.preview':
    '🔍 *UPDATE TERSEDIA* (preview, belum diterapkan)\n\n• Branch: *{branch}*\n• `{from}` → `{to}`\n• Commit baru: *{n}*\n\n*Perubahan:*\n```\n{log}\n```\n\n*File ({files_n}):*\n{files}',
  'update.updated':
    '✅ *UPDATE DITERAPKAN*\n\n• Branch: *{branch}*\n• `{from}` → `{to}`\n• Commit baru: *{n}*\n• Install: {install}\n\n*Perubahan:*\n```\n{log}\n```\n\n_Bot restart sebentar lagi._',
  'update.unknown': '❌ Status update tidak dikenal: {status}',
  'update.rollback_running': '↩️ Mengembalikan ke versi sebelum update terakhir…',
  'update.rollback_done':
    '✅ *ROLLBACK SELESAI*\n\n• Dari: `{to}`\n• Kembali ke: `{from}`\n\n_Bot restart dengan versi lama._',
  'update.rollback_no_pending':
    'ℹ️ Tidak ada update tertunda untuk di-rollback. Bot sudah di versi yang terbukti hidup.',
  'update.rollback_failed': '❌ Rollback ke `{from}` gagal (reset ditolak).\n```\n{error}\n```',
  'update.rollback_install_failed':
    '❌ Kode sudah kembali ke `{from}`, tapi `bun install` gagal. Jalankan manual.\n```\n{error}\n```',
  'update.rollback_verify_failed':
    '❌ Kode kembali ke `{from}`, tapi verifikasi tetap gagal — kemungkinan `node_modules` tidak cocok. Jalankan `bun install` manual.\n```\n{error}\n```',
  'restart.going_down':
    '🔄 *RESTART*\n\n• Mode: {mode}\n• Percobaan: {n}/{max} dalam 3 menit\n\n_Menyimpan database lalu menyalakan ulang…_',
  'restart.mode_relaunch': 'relauncher (tanpa supervisor)',
  'restart.rate_limited':
    '⛔ Restart ditolak: sudah {max} kali dalam 3 menit. Kemungkinan kode baru crash berulang.\nCek log dulu, coba lagi dalam *{wait} detik*.',
  'restart.launch_failed':
    '❌ Gagal menyiapkan relauncher, jadi restart *dibatalkan* — bot tetap hidup.\nJalankan manual: `bun index.js` (atau `pm2 restart ambatron`).',
  'reload.done': '✅ Reload selesai — {n} plugin, {ms} ms. Proses tidak dimatikan.'
};
