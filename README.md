# SANTAP 6.10.0

**Sajian Aman, Nutrisi Tepat, Asuhan Pascastroke**

Buku rawat digital untuk keluarga yang merawat penyintas stroke di rumah. SANTAP membantu menjalankan dan mencatat rencana gizi dari tenaga kesehatan, lalu membawa ringkasannya saat kontrol.

Dikembangkan oleh:
- Deddy Eko Heryanto, S.T. (Pranata Komputer Ahli Muda)
- Yetti Wira Citerawati SY, S.Pd., S.Gz., M.Pd. (PLP Ahli Muda)

Poltekkes Kemenkes Palangka Raya

## Isi aplikasi

Tata letak **Buku Rawat + Hari ini**: halaman Hari ini untuk kegiatan harian, tujuh bab bernomor untuk belajar dan mengatur, serta lampiran.

| Bagian | Fungsi |
|---|---|
| Hari ini | Minum per gelas, urutan makan dan perawatan mulut, obat hari ini (dari kartu darurat), buang air, pengingat timbang, kontrol berikutnya |
| Bab 1 Ukur tubuh | Perkiraan tinggi dan berat (AntroGizi). Formula belum diverifikasi hanya muncul di mode peneliti sebagai pembanding |
| Bab 2 Rencana tekstur | Salin rencana tenaga kesehatan: lewat mulut atau NPO, status rencana, level IDDSI, batas natrium, pantangan, target minum, warfarin |
| Bab 3 Menu | Daftar menu disetujui ahli gizi, ide hidangan draf yang perlu persetujuan, rencana makan mingguan yang bisa dicetak |
| Bab 4 Cek label | Mesin NutriBestie v4.1: natrium terhadap batas pasien, pantangan, alergen (mengandung dan dapat mengandung), gula dan pemanis, tabel gizi lengkap dengan %AKG, BTP, klaim kemasan, tingkat pengolahan NOVA, Nutri-Level minuman |
| Bab 5 Catatan harian | Minum, perawatan mulut, berat badan (timbang dibedakan dari perkiraan), sisa makan dengan tanda batuk atau tersedak dan suara basah, tekanan darah dan gula darah, hasil laboratorium (tanpa penilaian aplikasi), catatan harian dan pertanyaan untuk kontrol, vitamin K |
| Bab 6 Kelas pengasuh | Enam materi, masing-masing 10 soal (lulus minimal 8), ditambah cek diri pengasuh tanpa skor |
| Bab 7 Tanya NutriBestie | Tanya jawab seputar label. Tanda darurat tidak dikirim ke AI |
| Lampiran | Jadwal kontrol (file kalender .ics), ringkasan untuk tenaga kesehatan (salin, bagikan, WhatsApp, cetak), tren catatan 14 atau 30 hari, cadangan dan hapus data, status formula, Beri masukan dengan rekap CSV |
| Untuk tenaga kesehatan | Catatan kunjungan (temuan, edukasi, tindak lanjut), unduh semua catatan dalam satu CSV, lembar catatan kertas 7 hari untuk dicetak |
| Kartu darurat | Obat, alergi, rencana makan, dan kontak keluarga dalam satu kartu untuk dicetak atau dibagikan, dibuka dari tombol Darurat |
| Pengingat dan tampilan | Pengingat harian minum, perawatan mulut, dan timbang lewat file kalender HP (.ics, 90 hari); ukuran tampilan Besar dan Sangat besar; tombol Bacakan materi kelas bila HP punya suara bahasa Indonesia |
| Navigasi | Cari di SANTAP, tombol Lompat ke bagian di halaman panjang, tombol Ke atas |
| Riwayat dan cadangan | Riwayat versi rencana Bab 2 dan perubahannya di ringkasan; pengingat cadangan mingguan di Hari ini |
| Persiapan pulang dan pencarian | Daftar periksa 15 butir sebelum pulang dari rumah sakit; kartu Minggu ini di Hari ini; Cari di SANTAP di halaman Buku rawat |
| Istilah | Istilah seperti IDDSI, NPO, aspirasi bergaris titik-titik dan bisa diketuk untuk melihat artinya |
| Peran pengguna | Pengasuh, keluarga pasien, perawat, ahli gizi, dan tendik PLP Poltekkes. Peran mengubah petunjuk dan jalan pintas, bukan wewenang. Peran PLP punya mode latihan dengan data contoh |

Panduan lengkap untuk orang awam ada di dalam aplikasi (menu **Panduan**).

## Cara kerja

- Semua data tersimpan di peramban perangkat pengguna (localStorage, awalan `pulih_`). Tidak ada akun dan tidak ada basis data.
- Huruf dan ikon disimpan di repo ini. Aplikasi tidak memuat apa pun dari Google atau layanan pihak ketiga.
- Bisa dipasang di HP dan dipakai tanpa internet (PWA: `manifest.webmanifest` dan `sw.js`).
- AI dipakai lewat dua cara: **AI milik pengguna sendiri** (salin prompt, tempel jawaban JSON) yang jalan di GitHub Pages, atau **server opsional PHP** bila dipasang di hosting.
- Semua perhitungan gizi, Nutri-Level, alergen, dan BTP dikerjakan mesin aturan di peramban, bukan oleh AI.

## Memasang di GitHub Pages

1. Buat repositori baru di GitHub, misalnya `santap`.
2. Unggah **seluruh isi** folder ini ke cabang `main` (Add file, lalu Upload files). Pastikan folder `fonts` dan `icons`, serta file `sw.js`, `manifest.webmanifest`, dan `.nojekyll` ikut terunggah.
3. Buka Settings, lalu Pages. Source: **Deploy from a branch**, cabang `main`, folder `/ (root)`. Simpan.
4. Tunggu 1 sampai 3 menit. Situs aktif di `https://NAMA-AKUN.github.io/santap/`.
5. Opsional: domain sendiri lewat Settings, Pages, Custom domain. Centang Enforce HTTPS. Mode luring dan pemasangan di HP hanya bekerja di HTTPS.

Folder `server-opsional` dan `pengembangan` boleh ikut terunggah. GitHub tidak menjalankan PHP, dan tidak ada kunci di dalamnya.

## Server opsional (baca foto dan tanya otomatis)

Untuk hosting cPanel dengan PHP 8: pakai paket terpisah **santap-hosting-php-v6.10.0.zip** yang sudah berisi folder `api` di samping `index.html`. Bila memakai repo ini, **salin folder `server-opsional/api` ke samping `index.html`** sehingga alamatnya menjadi `situs-anda/api/label.php`, `situs-anda/api/chat.php`, dan `situs-anda/api/masukan.php`. Aplikasi mendeteksi server otomatis.

Petunjuk lengkap, termasuk kode akses dan OpenRouter: `server-opsional/BACA-SAYA-SERVER.txt`.

## Jangan pernah

- Mengunggah `config.php`, kunci API, atau kode akses ke GitHub. Repositori publik dapat dibaca siapa saja.
- Menambahkan data pasien atau file cadangan pengguna ke repositori.

## Dokumen lain

| File | Isi |
|---|---|
| `TESTING.md` | Hasil 212 uji otomatis dan daftar yang belum diuji |
| `UJI-PENGGUNA.md` | Lembar uji untuk empat kelompok: pengasuh, keluarga pasien, perawat dan ahli gizi, tendik PLP Poltekkes (Gerbang 4) |
| `docs/AUDIT-v6.md` | Status setiap temuan audit v5.4: ditutup atau masih terbuka |
| `design-system/MASTER.md` | Palet, token, tipografi, kontras, dan tata letak |
| `pengembangan/` | Kode sumber, skrip build, dan skrip uji |

## Mengubah aplikasi

Ubah file di `pengembangan/src/`, lalu jalankan `python3 pengembangan/build.py`. Skrip menulis ulang `index.html`, `sw.js`, dan `manifest.webmanifest` di akar repo dan memeriksa bahwa tidak ada em-dash, tidak ada pemanggilan Google Fonts, dan tidak ada id ganda. Nama cache service worker berubah otomatis, sehingga pengguna mendapat pita "Versi baru".

## Huruf

Fraunces dan Atkinson Hyperlegible berlisensi SIL Open Font License 1.1. Lisensi ada di folder `fonts`.

## Penafian

SANTAP adalah alat bantu pengasuh. Hasilnya bukan diagnosis, terapi, atau pengganti penilaian tenaga kesehatan. Untuk tanda stroke mendadak, segera ke IGD atau hubungi 119.
