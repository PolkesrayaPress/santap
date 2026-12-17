# Changelog

## 6.0-beta5.13, 2026-12-16
- Penyederhanaan UX untuk pengasuh: halaman **Catat** dengan pilihan tiga tugas, pintasan Beranda dan Panduan tiga langkah. Navigasi bawah kini mengarah ke pemilih Catat, dengan label 15 px pada ponsel, dan nama tab Ringkas diperjelas menjadi Laporan.
- Memindahkan **cadangkan/pulihkan** ke Keamanan dan Privasi; laporan tetap di Ringkasan. Memindahkan **hapus semua data** ke panel tertutup Keamanan dengan centang pengakuan eksplisit serta konfirmasi dua klik. Guard data rusak dan tab lama tetap wajib.
- Rute dan formulir lama tidak dihapus. Tidak ada perubahan IDDSI, formula gizi, skema `localStorage`, format `.santap`, endpoint PHP, palet, logo, footer 18 tautan, atau identitas pengembang.
- Kunci cache baru `santap-shell-v6-beta5-13`; pengujian teknis sintetik tidak menggantikan UAT pengasuh, penilaian klinis, dan pengujian HTTPS nyata. Status BETA CANDIDATE.


## 6.0-beta5.12, 2026-12-15
- Menambahkan pemeriksaan kesiapan penggunaan tanpa internet pada menu Panduan. Memeriksa service worker aktif, cache versi terbaru, dan 10 aset statis, tanpa memuat ulang jaringan atau membaca data kesehatan.
- Menambahkan peringatan saat browser melaporkan offline dan pesan jika registrasi service worker gagal. Ini bukan pengukuran jaringan dan bukan bukti PWA offline pada hosting nyata.
- Memindahkan registrasi PWA ke `santap-pwa.js`, memperbarui `sw.js` untuk menyimpan dependensi baru dan mengganti nama cache. Format penyimpanan/cadangan, rumus, aturan IDDSI, menu, warna, tautan dan footer tidak berubah.
- Distribusi GitHub Pages 14 berkas, engineering dipisah ke arsip masing-masing maksimum 90 berkas. Uji HTTPS nyata pada hosting dan perangkat tetap NOT_RUN.
- Status BETA CANDIDATE; belum ada deployment atau validasi klinis.


## 6.0-beta5.11, 2026-12-15
- Menambahkan filter rentang tanggal inklusif pada riwayat pengamatan makan/menelan dan menggabungkannya dengan tiga filter yang sudah ada.
- Validasi interval terbalik dengan peringatan jelas. Hapus filter mengosongkan tanggal; pencarian hanya membaca `localStorage`.
- Tidak ada perubahan format data, logika gizi, IDDSI, URL, footer, palette, backend atau skema cadangan.
- Cache PWA diperbarui. Distribusi GitHub Pages dipisah dari arsip internal, maksimum 90 berkas per paket.
- Tetap BETA CANDIDATE: tidak ada deployment HTTPS, UAT pengasuh atau validasi klinis.


# SANTAP changelog

## 6.0-beta5.10, 2026-12-15

- Menambah **Cari tanggal, kejadian, atau catatan**, **Jenis kejadian**, **Status penyampaian** serta **Hapus filter** di Riwayat pengamatan makan/menelan. Teks, kejadian dan status digabungkan secara AND; teks tidak peka kapital. Hasil dihitung dan dihalaman 30 catatan per halaman termasuk sampai 500 catatan lama.
- Pencarian hanya menggunakan memori browser dan tidak memanggil API, tidak menulis `localStorage`, tidak menyimpan keyword, serta tidak mengubah urutan/isi data asli. Ketika tidak cocok, ada pesan berbeda dari riwayat benar-benar kosong. Tombol Edit/Hapus tetap mengikat indeks data asal.
- Setelah koreksi yang tidak lagi cocok dengan filter, tampilkan penjelasan dan cara melihatnya. Peringatan data korup tidak dapat ditutupi hasil pencarian. Kontrol diberi label, status jumlah hasil, dan diuji pada mode terang/gelap serta empat viewport.
- Versi cache PWA dan metadata `appVersion` dalam cadangan diperbarui, **tanpa** mengubah format data/kriptografi. README, peta dependensi dan tes diperbarui. PHP opsional, formula, IDDSI, menu, footer 18 tautan, CSS/token dan kredit pengembang dipertahankan.
- Uji source terisolasi, regresi pengamatan/laporan/cadangan, sintaks dan ZIP final dicatat dalam `TEST_REPORT.md`. PWA HTTPS nyata, perangkat fisik dan validasi klinis belum dilakukan. Status tetap **BETA CANDIDATE**.

## 6.0-beta5.9, 2026-12-14

- Riwayat pengamatan makan dan menelan yang sebelumnya hanya menampilkan 30 catatan terbaru kini memakai halaman 30 catatan. **Lebih baru** dan **Lebih lama** membuka semua catatan yang tersimpan (hingga 500), dalam urutan tanggal terbaru dan posisi input.
- Tombol **Ubah** dan **Hapus** pada halaman lama menggunakan indeks catatan asli, bukan posisi halaman. Setelah edit, halaman catatan yang diperbarui ditampilkan; setelah menghapus entri terakhir pada halaman, navigasi menyesuaikan. Perpindahan halaman tidak mengubah penyimpanan atau membuang perubahan yang sedang disunting.
- Menambahkan penanda `Menampilkan X–Y dari N catatan` dan `Halaman P dari Q`, tombol keyboard-accessible dan status batas halaman; tidak menambah data pasien, sinkronisasi atau pengambilan keputusan klinis.
- `index.html` menambahkan entri riwayat versi baru; cache shell `santap-shell-v6-beta5-9` dan metadata versi backup diselaraskan. Tidak mengubah format `.santap`, skema `pulih_swallowObservations`, maksimum 500 catatan, rumus, IDDSI, endpoint PHP, ikon footer, palet, navigasi, atau atribusi pengembang.
- Pengujian terfokus dengan data sintetis dan browser terisolasi. PWA HTTPS/offline nyata dan persetujuan klinis belum dilakukan. Status **BETA CANDIDATE**.


## 6.0-beta5.8, 2026-12-13

- Tambahkan alur **Ubah**, **Simpan perubahan**, **Batal perubahan** pada riwayat pengamatan makan dan menelan. Koreksi menimpa satu entri yang dipilih, bukan menambah duplikasi; tidak menulis data sebelum pengguna memilih Simpan.
- Tombol **Hapus** sekarang meminta konfirmasi per entri untuk mengurangi penghapusan tidak sengaja. Penolakan atau kegagalan penyimpanan mempertahankan catatan lama. Peringatan data rusak dan pengaman tab lain tetap berlaku.
- Koreksi otomatis ikut laporan kontrol dan cadangan berikutnya melalui kategori data yang sama. Format cadangan `.santap`, struktur kunci dan pembatasan klinis tidak berubah. Laporan lama yang sudah disalin/cetak tidak ikut berubah otomatis.
- PWA cache `santap-shell-v6-beta5-8`; metadata versi backup beta5.8. Tidak mengubah formula, level IDDSI, server PHP opsional, ikon footer, desain, pengguna, dan endpoint.
- Uji browser pada synthetic DOM dan Node WebCrypto dicatat di `TEST_REPORT.md`; HTTPS/PWA offline nyata dan sign-off klinis belum dilakukan. **BETA CANDIDATE**.


## 6.0-beta5.7, 2026-12-13

- Tambahkan **catatan pengamatan makan dan menelan** pada Bab Catatan makan, untuk kejadian yang dilihat pengasuh, bukan diagnosis atau verifikasi menelan aman. Input validasi tanggal/waktu/jenis kejadian, catatan opsional, status sudah disampaikan, riwayat dan hapus entri.
- Simpan di `pulih_swallowObservations` dengan gagal-tertutup saat penyimpanan penuh, data rusak atau pengaman tab mengunci; daftarkan kunci baru dalam `santap-tab-guard.js` agar perubahan di tab lain mengunci penyuntingan; sanitasi tampilan dan batas maksimal 500 pengamatan. Tidak membuat akun, sinkronisasi atau transfer data keluar.
- Laporan Kontrol 7/14/30 hari mencakup pengamatan dan menegaskan bahwa tidak adanya catatan bukan bukti tidak adanya kejadian. Cadangan terenkripsi memvalidasi kategori baru, tetap menerima cadangan lama yang sah, dan penghapusan semua data mencakup kategori baru.
- Tambahkan `santap-observasi.js` ke shell PWA, versi cache `santap-shell-v6-beta5-7`. Perbarui panduan, kode, UAT dan laporan pengujian.
- Tidak mengubah formula, IDDSI, regulasi Nutri-Level, server PHP opsional, URL, footer, warna, font, navigasi, atau kredit pengembang. Tidak dilakukan deployment.
- Tetap BETA karena validasi klinis, keamanan endpoint PHP publik, dan pengujian HTTPS/offline nyata belum selesai.


## 6.0-beta5.6, 2026-12-10

- FIX-05: tanggal bawaan catatan di halaman Harian dan modul lanjutan diperbarui ketika aplikasi kembali aktif sesudah pergantian hari. Tanggal pilihan manual tidak ditimpa; grafik tujuh hari, ringkasan, dan panel hari ini disegarkan.
- Laporan Kontrol secara eksplisit memberi konteks bahwa level IDDSI dan rencana diet yang tercantum adalah data yang tersimpan **saat laporan dibuat**, bukan bukti historis per tanggal makan.
- Tidak mengubah algoritma gizi, status izin oral, struktur penyimpanan, format cadangan terenkripsi, endpoint PHP opsional, desain, logo, footer, dan identitas pengembang.
- Pengujian RED/GREEN serta regresi dicatat dalam TEST_REPORT.md; uji enkripsi historis memiliki assertion substring acak yang flaky, dicatat sebagai utang tes tanpa menghapus bukti gagal.
- Memperbarui cache shell PWA ke `santap-shell-v6-beta5-6`, README, manual UAT, peta kode, dan manifest. Tidak ada deployment.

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
