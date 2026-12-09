# SANTAP v6.0-beta4

**Sajian Aman, Nutrisi Tepat, Asuhan Pascastroke**

SANTAP adalah **prototipe beta** pendamping pengasuh keluarga untuk mencatat pelaksanaan rencana gizi dari tenaga kesehatan. **Bukan** pengganti pemeriksaan disfagia, diet klinis, diagnosis stroke, atau keputusan pengobatan. Versi ini **belum mendapat validasi klinis pengguna/pasien**. Untuk gejala stroke mendadak, segera ke IGD atau hubungi 119.

## Pengembang dan pengguna

Dikembangkan oleh:
- Deddy Eko Heryanto, S.T. (Pranata Komputer Ahli Muda)
- Yetti Wira Citerawati SY, S.Pd., S.Gz., M.Pd. (PLP Ahli Muda)

Poltekkes Kemenkes Palangka Raya.

**Pengguna aplikasi:** pengasuh keluarga; tenaga kesehatan dapat menelaah ringkasan. Tidak ada pilihan role, modul, atau hak akses **PLP/tendik sebagai pengguna**. Penyebutan PLP pada daftar pengembang tetap dipertahankan sebagai atribusi.

## Fitur

### Tujuh bab Buku Rawat

1. **Ukur**: estimasi antropometri untuk bahan pembelajaran. Formula yang belum memenuhi verifikasi tidak dirata-ratakan menjadi berat badan pasien, dan tidak dipakai menghitung IMT klinis.
2. **Tekstur**: mencatat **status boleh/tidak boleh lewat mulut** sesuai rencana, level IDDSI yang sudah diberikan, penetap dan tanggal. Sistem **tidak menentukan** level.
3. **Menu**: memilih *hanya* menu dari daftar yang telah dicatat berdasarkan rencana tenaga kesehatan. Belum ada perhitungan zat gizi TKPI atau resep generatif.
4. **Label**: pemeriksaan label NutriBestie dengan isian manual atau AI milik pengguna; hasil AI harus diverifikasi terhadap kemasan.
5. **Harian**: catat jumlah cairan yang diminum, target cairan **jika ditetapkan tenaga kesehatan**, perawatan mulut, berat terukur, dan tautan ke catatan makan.
6. **Kelas**: tiga topik pengenalan dan kuis singkat nonsertifikasi; materi memerlukan review klinis.
7. **Tanya**: asisten edukasi label NutriBestie. Mode AI mandiri (salin prompt) tidak membutuhkan API berbayar.

### Pengamanan alur makan dan minum pada beta2

- **Pencatatan cairan** hanya menerima entri baru bila rencana yang tercatat mengizinkan pemberian melalui mulut dan menyebut level cairan IDDSI, penetap, serta tanggal. Level makanan saja tidak cukup.
- **Rencana menu oral** hanya menerima entri baru bila rencana yang tercatat menyebut level tekstur makanan, penetap, tanggal, dan daftar menu. Level cairan saja tidak cukup.
- Setelah level, penetap, tanggal, atau daftar menu berubah, rencana menu tersimpan sebelumnya diberi label **riwayat saja, tidak aktif**. Catatan lama tidak dihapus. Menu dari beta1 tanpa informasi pengaitan resep juga ditandai sebagai riwayat sampai dicatat ulang dari dokumen petugas.
- Pembatasan ini adalah pemeriksaan kelengkapan entri, **bukan verifikasi klinis** bahwa makanan atau minuman aman ditelan.
- Perintah **Hapus semua data** sekarang membersihkan ulang nilai antropometri bawaan yang sempat tertulis saat halaman diinisialisasi ulang, dan memberikan peringatan bila penyimpanan tidak berhasil dihapus.

### Cadangan dan pemulihan terenkripsi pada beta3

- **Kegunaan:** pindahkan seluruh catatan lokal `pulih_*` SANTAP antarperangkat, atau simpan cadangan sendiri ketika mengganti browser/HP. Ini bukan sinkronisasi otomatis dan tidak menggunakan server.
- **Ekspor:** di Ringkasan > Cadangkan dan pindahkan catatan, buat kata sandi kuat minimal 12 karakter, lalu unduh file `.santap`. Ekspor mencakup rencana diet, catatan makan/minum, data antropometri, kontrol dan informasi lain yang tersimpan. Data terenkripsi di browser menggunakan **AES-256-GCM**, dan kunci diturunkan melalui **PBKDF2-SHA256 250.000 iterasi** dengan salt acak.
- **Impor:** buat cadangan data tujuan lebih dulu. Pilih file `.santap`, masukkan kata sandi yang benar, centang persetujuan, tinjau dialog konfirmasi, lalu pulihkan dan **Muat ulang**. Seluruh catatan SANTAP pada browser tujuan akan **diganti**, bukan digabung. Aplikasi menolak format tidak dikenal, level IDDSI tidak sah, rentang nilai yang tidak sesuai, dan ukuran file di atas 2 MB.
- **Peringatan:** kata sandi tidak disimpan atau dikirim; bila lupa, berkas tidak dapat dipulihkan. Penyimpanan asal `localStorage` **tetap tidak dienkripsi**, jadi kunci layar perangkat wajib digunakan. Data kesehatan tidak otomatis hilang dari perangkat lama. Hindari perangkat bersama, dan jangan mengirim file/kata sandi melalui kanal yang tidak aman.
- Fitur memerlukan browser yang mendukung Web Crypto pada origin aman (HTTPS atau localhost). Pengujian pada hosting HTTPS nyata masih tertunda. Jangan gunakan data pasien nyata selama kandidat beta.

### Pengaman dua tab pada beta4

- Apabila tab SANTAP lain mengubah atau menghapus catatan, **tab yang sedang Anda baca akan dikunci untuk penyuntingan** (teks yang belum disimpan tetap dapat dipilih dan disalin) dan muncul peringatan. Ini mengurangi kemungkinan catatan lama menimpa hasil pemulihan yang lebih baru.
- **Cara melanjutkan:** salin dahulu tulisan dalam formulir yang belum disimpan bila diperlukan, kemudian tekan **Muat ulang agar catatan terbaru tampil**. Jangan menggunakan dua tab SANTAP secara bersamaan untuk mencatat pasien.
- Perubahan **tema terang/gelap** tidak memicu penguncian; perubahan kategori catatan kesehatan SANTAP atau penghapusan seluruh penyimpanan browser akan memicunya.
- Mekanisme ini memakai event `storage` dan penguncian UI. **Bukan sinkronisasi otomatis, database lock, atau perlindungan atomik dari dua perubahan yang terjadi persis bersamaan**. Tidak mencegah penghapusan `localStorage` oleh pengaturan browser maupun perangkat lain. Jangan menganggapnya sebagai jaminan integritas data klinis.

### Menu pendukung

- Vitamin K: catatan pangan *opsional*, aktif setelah pengasuh mengonfirmasi resep warfarin; tanpa perubahan dosis.
- Cek diri pengasuh: lima pertanyaan refleksi tanpa skor diagnosis.
- Jadwal kontrol: kalender lokal dan ekspor `.ics` tanpa nama pasien dan tanpa notifikasi server.
- Ringkasan untuk tenaga kesehatan: catatan rencana, makan, minum, timbang, dan jadwal; dapat disalin.
- Progressive Web App (PWA): service worker hanya menyimpan **berkas statis** untuk penggunaan luring setelah kunjungan online pertama. Data pasien tetap di `localStorage`; AI otomatis dan font web memerlukan koneksi. Pengujian offline penuh **belum dilaksanakan** pada lingkungan deployment.

## Instalasi untuk uji lokal atau GitHub Pages

1. Buka folder `santap/` di dalam arsip. Untuk GitHub Pages, **unggah isi folder** (`index.html`, `santap-tab-guard.js`, `santap-v6.js`, `santap-backup.js`, `sw.js`, `icon.svg`, `manifest.webmanifest`, `.nojekyll`, dan file dokumen). Jangan unggah ZIP mentah sebagai halaman. **Untuk GitHub Pages unggah hanya aset aplikasi statis** (`index.html`, `santap-tab-guard.js`, `santap-v6.js`, `santap-backup.js`, `sw.js`, `icon.svg`, `manifest.webmanifest`, `.nojekyll`); jangan unggah `server-opsional/`, `tests/`, atau dokumen internal ke website publik.
2. Pada GitHub: buat repo, unggah file ke root branch `main`, lalu Settings > Pages > Deploy from a branch > `main` > `/ (root)`. Setelah HTTPS aktif, akses URL tersebut.
3. PWA: buka aplikasi online terlebih dahulu, lalu gunakan opsi browser **Instal aplikasi** atau **Tambahkan ke layar utama** bila tersedia. Tidak semua browser menampilkan opsi install.
4. Jangan mengunggah data pasien, kunci API, atau `server-opsional/api/config.php` ke GitHub. Folder `server-opsional/` adalah contoh untuk hosting PHP dan **tidak diperlukan** untuk GitHub Pages.
5. **Mode AI server opsional tidak disarankan diaktifkan pada publik** sampai endpoint dilindungi dengan autentikasi dan pembatasan akses yang diuji. Pembatasan IP pada baseline belum setara autentikasi.
6. Gunakan data sintetis saja selama beta. Sebelum penggunaan nyata wajib validasi ahli gizi, tenaga yang kompeten dalam disfagia, dan tata kelola data kesehatan.

## Panduan singkat pengguna

- Mulai dari **Tekstur (Bab 2)**. Pilih status izin lewat mulut sesuai instruksi tenaga kesehatan. Masukkan nama/profesi penetap, tanggal, dan level yang tertulis. Jika tidak tahu, jangan menebak.
- Buka **Harian (Bab 5)** untuk mengisi jumlah yang *sudah benar-benar diminum*, berat hasil penimbangan langsung, dan centang perawatan mulut bila sudah dilakukan. Target cairan tidak boleh ditentukan aplikasi atau pengasuh sendiri.
- Buka **Menu (Bab 3)** untuk menuliskan jadwal pemberian dari daftar menu yang sudah dicatat dan disetujui tenaga kesehatan. Aplikasi tidak menilai apakah tekstur makanan siap ditelan.
- Catat sisa makan melalui halaman **Catatan Makan** (tautan di Harian).
- Bila pasien mendapat warfarin, buka **Vitamin K**. Jangan mengubah obat atau menghindari semua sayur hijau berdasarkan catatan aplikasi.
- Tambahkan jadwal kontrol; unduh `.ics` untuk disimpan di kalender lokal.
- Sebelum kontrol, buka **Ringkasan**, periksa data, dan pilih salin. Jangan memasukkan data identitas pasien saat menggunakan AI publik.
- Bila ingin membuat cadangan, buka **Ringkasan > Cadangkan dan pindahkan catatan**. Gunakan kata sandi minimal 12 karakter, unduh `.santap` dan simpan kata sandi secara terpisah. Untuk pemulihan, cadangkan data tujuan lebih dulu, impor file, setujui penggantian data, kemudian muat ulang aplikasi.
- Untuk menghapus data, buka **Ringkasan** lalu tekan **Hapus semua data di perangkat ini** dua kali. Ini tindakan lokal yang tidak dapat dibatalkan.

## Privasi, perangkat dan keterbatasan

- Tidak ada akun pasien atau database server dalam paket statis. Catatan disimpan di `localStorage` browser, tidak terenkripsi secara terpisah. Jangan gunakan browser/perangkat bersama untuk data kesehatan.
- Cache PWA menyimpan kode, bukan data pasien. Browser dapat menghapus `localStorage` kapan saja. Cadangan terenkripsi disimpan dalam file yang diunduh ke perangkat dan hanya dapat dibuka menggunakan kata sandi yang benar.
- Google Fonts dimuat dari pihak ketiga jika perangkat online. Saat offline font sistem dipakai sebagai fallback.
- Mode AI otomatis pada server opsional bisa mengirim data kepada penyedia AI pihak ketiga setelah persetujuan terpisah. Hindari data identitas pasien.
- Laporan kelayakan teknis pada kandidat ini tidak sama dengan validasi klinis, aksesibilitas lengkap, keamanan produksi, atau uji lapangan.

## Status dan rollback

**v6.0-beta4: CANDIDATE / BETA, belum STABLE.**

Untuk rollback kode statis, unggah kembali seluruh aset ZIP `santap-github-v6.0-beta3.zip` dari salinan aman, termasuk `sw.js`, lalu pastikan cache service worker diperbarui. Data `pulih_*` tidak otomatis terhapus bila file aplikasi diganti. Sebelum rollback, unduh dan uji cadangan terenkripsi yang diperlukan. Beta3 dapat membaca format `.santap` v1 dari beta4, tetapi tidak memiliki peringatan perubahan lintas tab. Jangan gunakan rollback untuk melewati peninjauan klinis atau privasi. Menu historis tetap harus diperiksa terhadap rencana tenaga kesehatan. Jangan menghapus data pasien tanpa izin. Tidak dilakukan deployment produksi pada batch ini.

Baca juga `CHANGELOG.md`, `TEST_REPORT.md`, dan `SANTAP_PROJECT_STATE.md` di dalam paket. Sistem desain asli tetap di `design-system/MASTER.md`.
