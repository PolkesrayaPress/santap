# Status temuan audit SANTAP 5.4 di versi 6.0

Sumber temuan: audit independen terhadap `santap-github-v5.4.zip` (29 November 2026). Dokumen ini disusun agar auditor bisa memeriksa ulang dengan bahan yang sama. Bukti uji ada di `TESTING.md`.

## Tabel temuan

| Tingkat | Temuan v5.4 | Status v6.0 | Perubahan dan bukti |
|---|---|---|---|
| Kritis | Rumus BB Mulyasari dan Gibson dirata-ratakan menjadi satu angka utama | **Ditutup** | Rata-rata dihapus. Setiap formula berdiri sendiri dengan populasi asal dan ketidakpastian (SEE 4,90 kg untuk Mulyasari). Uji: "Angka utama BB = Mulyasari, bukan rata-rata" |
| Tinggi | Formula "Belum diverifikasi" masih bisa dipilih dan dihitung | **Ditutup** | Formula berstatus belum diverifikasi tidak tampil kecuali "mode peneliti" dinyalakan. Di mode itu hasilnya tampil sebagai kotak "Pembanding" merah muda, tidak menjadi angka utama, tidak dipakai untuk IMT, dan tidak masuk ringkasan. Uji: 3 butir Audit-1 |
| Tinggi | Level IDDSI bisa disimpan tanpa penetap atau tanggal | **Ditutup** | Status rencana tiga pilihan. "Rencana telah dicatat" tidak bisa disimpan tanpa nama penetap dan tanggal (tanggal masa depan ditolak). "Belum ada rencana tertulis" mematikan pilihan level. "Perlu konfirmasi" ditandai kuning di semua halaman. Data v5.4 dimigrasi otomatis: tanpa penetap dan tanggal menjadi "Perlu konfirmasi" |
| Tinggi | Tidak ada penanganan pasien yang tidak boleh lewat mulut | **Ditutup** | Pilihan "Tidak boleh lewat mulut (NPO atau selang)" mematikan level, target minum, catatan minum, tombol makan, dan rencana menu; Cek label menampilkan larangan; perawatan mulut tetap aktif. Uji: 4 butir NPO |
| Tinggi | Kalimat "semua minuman, termasuk kuah dan obat cair, mengikuti level ini" | **Ditutup** | Diganti: "Bentuk atau kekentalan obat mengikuti petunjuk dokter atau apoteker. Jangan diubah sendiri." Juga ada di Panduan bagian 6 |
| Tinggi | Endpoint AI tanpa autentikasi pengguna | **Sebagian ditutup** | Ditambah kode akses opsional (`access_code` di config.php, diperiksa dengan `hash_equals`, dikirim lewat header `X-Santap-Code`). Ini perlindungan dasar, bukan login: siapa pun yang mengetahui kode bisa memakai server. Batas per IP, kuota harian, dan cek Origin tetap. Diuji dengan PHP: tanpa kode 401, dengan kode 200. Autentikasi per pengguna yang kuat butuh sistem akun dan basis data, yang sengaja tidak dibuat agar tidak menyimpan data pasien di server |
| Sedang | Data di localStorage tanpa perlindungan akses terpisah | **Sebagian ditutup** | Ditambah: cadangan JSON (tanpa kode akses), pemulihan dengan validasi isi, hapus semua data dengan dua kali tekan, dan peringatan perangkat bersama. **Tidak ditambah PIN atau enkripsi**, karena PIN di peramban tanpa server tidak melindungi dari orang yang membuka alat pengembang; halaman Keamanan menjelaskan hal ini terus terang |
| Sedang | PWA belum ada | **Ditutup** | `manifest.webmanifest`, `sw.js` dengan cache berversi, pita "Versi baru", tombol pasang (Android) dan petunjuk iPhone. Uji luring: aplikasi terbuka, huruf termuat, pencatatan berjalan, penanda Luring tampil |
| Sedang | Dokumentasi: `api/` di ZIP tidak di akar situs | **Ditutup** | README menjelaskan pemindahan `server-opsional/api` ke samping `index.html`, dan tersedia paket kedua `santap-hosting-php-v6.0.zip` yang sudah berisi `api/` di akar |
| Sedang | Klaim "tidak ada koneksi eksternal" padahal memuat Google Fonts | **Ditutup** | Huruf disimpan di repo (`fonts/`, lisensi OFL). Uji: tidak ada satu pun permintaan ke host luar. Halaman Keamanan kini menjelaskan koneksi yang memang ada: permintaan halaman ke penyedia hosting, pemeriksaan `api/` di situs yang sama, dan pengiriman yang dilakukan pengguna sendiri |

## Gerbang penerimaan

| Gerbang | Status | Keterangan |
|---|---|---|
| 1 Keselamatan klinis | **Terpenuhi untuk aturan aplikasi** | Formula belum diverifikasi tidak menghasilkan angka utama; IDDSI mengikuti rencana tercatat. Isi klinis (materi kelas, ide menu) masih draf dan perlu tinjauan tenaga kesehatan |
| 2 Pengujian fitur | **Terpenuhi** | 89 uji otomatis untuk P1 sampai P7 dan modul lama: input, perhitungan, simpan, batal, data tidak lengkap, nilai di luar batas |
| 3 Pengujian luring | **Terpenuhi di Chrome** | Belum diuji di Safari iPhone |
| 4 Kemudahan pengasuh | **Terbuka** | Belum ada uji dengan pengasuh sungguhan. Lembar uji: `UJI-PENGGUNA.md` |
| 5 Dokumentasi | **Terpenuhi** | Panduan 16 bagian dengan tanya jawab dan daftar istilah, Keamanan, Riwayat, README, TESTING, dan dokumen ini disusun sesuai perilaku aplikasi |

## Rekomendasi rencana v6 dari audit

| Rekomendasi | Status |
|---|---|
| P1: bedakan BB timbang dan BB estimasi | Dilakukan. Perubahan berat dan persen hanya dari hasil timbang |
| P2: uji putus koneksi, penyimpanan, pembaruan | Putus koneksi dan penyimpanan diuji; pembaruan diuji secara logika, belum dengan dua rilis nyata |
| P3: edukasi opsional, tanpa dosis | Dilakukan. Hanya aktif bila warfarin dicentang. Tidak ada label "stabil" otomatis karena ambang angkanya tidak punya dasar yang bisa dirujuk; yang ditampilkan jumlah porsi dan jumlah hari tercatat per minggu |
| P4: refleksi, bukan diagnosis | Dilakukan. Tanpa skor, jawaban tidak disimpan, rujukan Healing119 |
| P5: ekspor kalender dan ringkasan | Dilakukan |
| P6: persetujuan klinis tiap resep | Dilakukan. Ide hanya bisa masuk daftar dengan nama penyetuju, dan hanya untuk level yang sama dengan rencana. Rencana mingguan hanya memakai menu disetujui |
| P7: materi tervalidasi dan evaluasi pengetahuan | Kuis ada. **Validasi materi masih terbuka** |
| Hari ini sebagai pusat aktivitas | Dilakukan |

## Yang masih terbuka

1. Uji pengasuh sungguhan (Gerbang 4).
2. Tinjauan tenaga kesehatan untuk materi kelas, ide menu, dan teks panduan.
3. Status formula yang masih "Belum diverifikasi" (Julia, Digssie, Demispan, Gibson, Wirawan, Jung) dan sumber primer Chumlea.
4. Temuan lama AntroGizi di luar aplikasi ini: tabel Harvard (celah 9,5 sampai 9,99 tahun) dan %LILA (tumpang tindih 90% dan 110%) tidak dipakai di SANTAP, tetapi perlu diperbaiki di AntroGizi.
5. Uji di Safari iPhone dan uji pembaruan PWA dengan dua rilis nyata.
