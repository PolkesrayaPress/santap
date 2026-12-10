# SANTAP changelog

## 6.0-beta5.5, 2026-12-10

- FIX-03 / F-07: tambah `santap-storage-health.js` untuk mendeteksi JSON lokal yang tidak terbaca, tipe data root yang salah, dan ukuran record berlebihan. Saat rusak, tampilkan peringatan aksesibel, jangan menghapus data, dan blokir penulisan serta penghapusan data dari aplikasi.
- Mesin `store` pada `index.html` dan `read/save` pada `santap-v6.js` kini memakai pemeriksaan integritas bersama; hasil fallback tidak pernah dijadikan izin otomatis untuk menimpa catatan rusak. Jika data berhasil dipulihkan, tab tetap dikunci sampai reload.
- Tambahkan **salinan darurat terenkripsi** menggunakan PBKDF2-SHA256/AES-256-GCM atas catatan mentah bila ditemukan kerusakan. Format `.santap-darurat` hanya untuk bantuan pemulihan manual, **tidak bisa diimpor** lewat mekanisme cadangan normal `.santap`.
- Cache shell PWA memuat modul integritas baru dan memakai nama cache beta5.5. Panduan README, laporan uji, peta dependensi dan UAT diperbarui.
- Tidak mengubah skema data, algoritma gizi, desain, menu, footer, URL, profil pengembang, atau endpoint PHP. Pemeriksaan JSON mendeteksi bentuk luar dan sintaks, bukan semua kesalahan isi bersarang.
- Pengujian: RED pada beta5.4 membuktikan catatan korup dapat tertimpa; unit/kriptografi/browser FIX-03 dan regresi fitur lama diuji pada kandidat dengan data sintetis. Tidak ada uji HTTPS publik atau validasi klinis. Status tetap **CANDIDATE/BETA**.


## 6.0-beta5.4, 2026-12-10

- FIX-02 / F-03: Nutri-Level untuk minuman kini meminta verifikasi apakah gula label mengandung laktosa; bila mengandung laktosa, jumlahnya per sajian harus diketahui agar dapat dikecualikan sebelum klasifikasi. Jika status atau jumlahnya tidak dapat diverifikasi, hasil huruf tidak ditampilkan.
- Data laktosa tidak ditebak dari nama bahan maupun foto AI. Status kembali ke "Belum diketahui" setiap kali formulir produk baru diisi atau setelah produk disimpan.
- Apabila komposisi/BTP pemanis belum tersedia dan hasil teoritis A/B, estimasi juga ditahan sampai data diperiksa. Ambang numerik gula, natrium, dan lemak serta pengecualian susu plain yang sudah ada tidak diubah.
- README.md ditulis ulang dalam format panduan proyek lengkap: identitas, fitur, penggunaan, alur, diagram, instalasi, privasi, pengujian, rollback, FAQ, roadmap dan hak penggunaan. Format disusun berdasarkan pola dokumentasi komprehensif yang diminta pengguna; README SARING asli tidak tersedia untuk perbandingan satu per satu.
- Peningkatan terbatas pada input label, panduan dan metadata versi/cache. Tidak mengubah IDDSI, data/format backup, laporan, menu, footer, palet atau profil pengembang. Tidak ada perubahan skema data.
- Hasil pengujian teknis di TEST_REPORT.md menggunakan data sintetis. Status tetap CANDIDATE/BETA, bukan validasi klinis/regulasi menyeluruh.

## 6.0-beta5.3, 2026-12-10

- FIX-01 / F-01: saat impor data label dari foto atau JSON untuk produk baru, kosongkan seluruh nilai produk lama sebelum mengisi bidang terbaca. Nilai `null` tetap kosong, dan setiap produk harus diverifikasi ulang terhadap kemasan.
- FIX-01 / F-02: gunakan pola **simpan terlebih dahulu, lalu ubah state** untuk resep, jurnal makan, dan daftar produk. Ketika `localStorage` gagal, tampilkan pesan dan pertahankan isian maupun data lama. Pemeriksaan penghapusan gagal juga ditambahkan.
- Input JSON label yang bukan objek ditolak tanpa membuat halaman gagal. Output pembacaan foto dibersihkan dengan parser yang sama dengan mode JSON manual.
- Kode kalkulator, aturan IDDSI, Nutri-Level, laporan, modul backup (kecuali metadata versi), keamanan tab, URL, menu, footer, font, warna, dan identitas pengembang dipertahankan.
- Pembaruan cache service worker dan metadata versi. Tidak ada perubahan skema data atau ketergantungan baru.
- TDD: 16 skenario FIX01 mengalami kegagalan yang relevan pada baseline (8 dari 11 test pertama gagal) sebelum patch; pada kandidat 16/16 lulus. Regresi teknis dan uji simulasi PWA tercatat dalam TEST_REPORT.md.
- **Kandidat BETA**, belum STABLE, belum dilakukan deployment atau validasi klinis.

## 6.0-beta5.2, 2026-12-10

- Mengganti 17 ikon panah identik pada tautan menu footer dengan **17 ikon vektor berbeda yang sesuai dengan fungsi tautannya** (jurnal, menu, kelas, rencana diet, label, tanya, makan, ukur, ringkasan, vitamin K, cek diri, kontrol, panduan, privasi, formula, riwayat, dan tentang). Ikon dekoratif menggunakan `aria-hidden`, teks tautan tetap terbaca pembaca layar.
- Seluruh 18 teks/URL tautan footer dan atribusi kedua pengembang tetap sama, tanpa garis bawah, dengan warna hover dan fokus keyboard tetap dari token warna SANTAP. Tidak memakai library ikon eksternal.
- Laporan kontrol 7/14/30 hari menambahkan **rincian berdasarkan tanggal yang benar-benar memiliki catatan**. Menampilkan jumlah entri makan, rerata porsi dimakan dari catatan, total cairan yang dicatat, berat timbang, dan checklist perawatan mulut pada tanggal terkait. Hari tanpa entri tidak dianggap asupan nol.
- Tidak mengubah rumus gizi, logika pengamanan IDDSI, data, API PHP opsional, atau mekanisme backup. Kunci cache PWA dan metadata versi cadangan diperbarui. Format data tetap sama.
- Uji terisolasi CSS/DOM/JS, regresi laporan, backup WebCrypto dan simulasi cache PWA dilakukan dengan data sintetis. Uji HTTPS produksi dan validasi klinis masih belum dilakukan.
- Status **CANDIDATE/BETA**, bukan verifikasi klinis atau deployment.


## 6.0-beta5.1, 2026-12-09

- Menyempurnakan semua tautan footer dengan **tanpa garis bawah**, **ikon panah kecil sebelum teks** pada seluruh daftar menu, dan perubahan warna saat hover atau fokus keyboard. Tautan merek tetap menggunakan logo SANTAP yang sudah tersedia.
- Warna baru tidak ditambahkan: hover memakai token `--sage` (mint), normal memakai `--cream` (butter), latar tetap `--teal-900`; ikon mengikuti warna teks.
- Penyesuaian fokus keyboard, target sentuh pada perangkat sentuh, dan preferensi pengurangan animasi.
- Kunci cache PWA diubah sehingga tampilan terbaru dimuat setelah instalasi/update. Metadata versi cadangan diperbarui tanpa mengubah enkripsi atau format data.
- Seluruh teks, URL, identitas pengembang, serta fitur P1 sampai P7 tidak diubah. Tidak ada fitur pengguna PLP/tendik yang ditambahkan.
- Kandidat **BETA**, bukan rilis klinis atau penerapan produksi.

## 6.0-beta5, 2026-12-09

- Menambahkan laporan catatan untuk kontrol (pilihan 7/14/30 hari) yang dapat ditinjau, disalin, atau dicetak melalui browser. Tidak ada skor klinis baru atau penyimpanan tambahan.
- Ringkasan menghindari penyamaan data tidak tercatat dengan nol; validasi data korup menghentikan penyusunan laporan.
- Mode cetak membatasi konten yang dicetak pada laporan terpilih dan memperingatkan pengguna tentang informasi pribadi.
- Service worker menyertakan `santap-laporan.js`; format cadangan `.santap` tidak berubah, penanda appVersion diperbarui.

## 6.0-beta4, 2026-12-09

- Menambahkan pengaman **perubahan data lintas tab** pada browser yang sama: mendengarkan perubahan `pulih_*` dan `localStorage.clear()`, menampilkan peringatan aksesibel, membekukan isian (teks tetap dapat dipilih/disalin), dan menyediakan tombol muat ulang.
- Perubahan preferensi tema tidak dianggap perubahan catatan pasien.
- Memblokir fungsi penyimpanan catatan utama, modul v6, serta pemulihan cadangan bila tab sudah tertinggal. Kontrol baru yang dirender setelah peringatan ikut dinonaktifkan.
- Memperbarui cache statis PWA agar memuat `santap-tab-guard.js` dan menghapus cache shell versi lama.
- Tidak ada perubahan rumus klinis, IDDSI, database, API PHP, palet, identitas dan atribusi pengembang, maupun pilihan role PLP/tendik pengguna.
- Uji browser sintetis serta WebCrypto nyata dan simulasi service worker telah dijalankan. Browser lingkungan pengujian **memblokir localhost**, sehingga uji dua tab pada origin sungguhan dan offline hosting tetap BLOCKED.
- Status **CANDIDATE/BETA**, belum untuk keputusan klinis, data pasien nyata, atau deployment produksi.


## 6.0-beta3, 2026-12-09

- Menambahkan cadangan data lokal **terenkripsi AES-256-GCM**, derivasi kunci PBKDF2-SHA256 (250.000 iterasi), salt dan IV acak melalui Web Crypto. Kata sandi tidak disimpan.
- Memungkinkan impor berkas `.santap` pada browser lain dengan validasi format, ukuran, tipe data, batas klinis dasar, persetujuan eksplisit, dan percobaan pemulihan transaksi bila penyimpanan gagal. Data lama tidak digabung otomatis.
- Setelah impor berhasil, kontrol pengubahan data dikunci sampai aplikasi dimuat ulang, untuk mencegah pengubahan catatan lama di layar yang belum disegarkan.
- Memperbarui panduan awam, keamanan/privasi, FAQ pindah ponsel, serta cache PWA agar memasukkan `santap-backup.js`.
- Menjaga tata letak, palet, footer, dua atribusi pengembang, P1 sampai P7, serta tidak menambahkan peran PLP/tendik sebagai pengguna.
- Tidak ada server baru, akses data pasien, pengujian klinis, atau deployment produksi.
- Status **CANDIDATE / BETA**. Pengujian interoperabilitas offline pada hosting HTTPS nyata belum dijalankan.

## 6.0-beta2, 2026-12-09

- Memisahkan kelengkapan rencana **makanan** dan **cairan**: pencatatan minum memerlukan level cairan, perencana menu memerlukan level makanan, keduanya harus disertai izin oral, penetap dan tanggal yang tercatat.
- Mempertahankan rencana menu lama saat resep berubah atau status NPO; seluruh rencana lama ditandai **riwayat saja / tidak aktif** sampai diperiksa ulang. Menu beta1 tanpa pengaitan ke rencana saat ini ditandai historis, tanpa menghapus data.
- Mengoreksi proses **Hapus semua data** agar nilai antropometri yang dibentuk ulang setelah reset tidak tertinggal di penyimpanan. Bila penghapusan gagal, UI memberikan peringatan.
- Menaikkan kunci cache service worker ke `santap-shell-v6-beta2`; pengujian unit simulasi cache dilakukan, tetapi pengujian HTTPS offline sungguhan masih tertunda.
- Mempertahankan 7 bab, P1 sampai P7, semua aset desain dan atribusi pengembang, serta tidak menambahkan akses pengguna PLP/tendik.
- Status tetap **BETA**: konten/formula klinis dan endpoint AI opsional belum dinyatakan aman untuk produksi.

## 6.0-beta1, 2026-12-09

- Peralihan tata letak ke **Buku Rawat + Teman Harian** dengan tujuh bab, akses cepat ponsel, dan desain token/palet tetap dari v5.4.
- P1: pencatatan minum, berat timbang langsung, dan checklist perawatan mulut (semua tersimpan secara lokal).
- P2: berkas PWA (`sw.js`, `manifest.webmanifest`, `icon.svg`) yang melakukan cache sumber statis saja.
- P3: pencatatan pangan terkait warfarin yang opsional dan tidak memberi dosis.
- P4: lima pertanyaan refleksi untuk pengasuh tanpa skor diagnosis.
- P5: jadwal kontrol dan ekspor kalender `.ics` tanpa identitas pasien.
- P6: perencana pelaksanaan menu dari daftar yang sudah dicatat dari rencana tenaga kesehatan, bukan generator resep atau kalkulator TKPI.
- P7: tiga pelajaran dan kuis pengantar yang masih berstatus draf untuk review klinis.
- Penguatan pengisian rencana IDDSI: status izin makan lewat mulut, penetap dan tanggal wajib sebelum disimpan; rencana lama tidak dihapus dan perlu konfirmasi ulang.
- Tidak menjumlah/rata-ratakan formula berat badan antropometri yang berstatus uji; tidak membuat IMT klinis dari estimasi tersebut.
- Memperbarui panduan dan matriks keterbatasan; menambahkan data v6 ke fungsi hapus data lokal.
- Tidak menambahkan peran **PLP/tendik sebagai pengguna**. Identitas dan gelar pengembang tetap seperti v5.4.

Status: **beta untuk pengujian dengan data sintetis**, bukan rekomendasi klinis atau rilis publik produksi.

## 5.4, historis

- Nama SANTAP dan fitur dasar sesuai paket sumber yang diterima.
