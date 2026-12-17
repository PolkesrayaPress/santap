<div align="center">
  <img src="icon.svg" width="96" height="96" alt="Ikon aplikasi SANTAP">

# SANTAP

### Sajian Aman, Nutrisi Tepat, Asuhan Pascastroke

**Buku rawat digital untuk membantu pengasuh keluarga mencatat pelaksanaan rencana gizi penyintas stroke di rumah.**

![Status](https://img.shields.io/badge/status-BETA%20CANDIDATE-f59e0b?style=flat-square)
![Version](https://img.shields.io/badge/versi-6.0--beta5.13-046670?style=flat-square)
![Platform](https://img.shields.io/badge/platform-Web%20%2F%20PWA-046670?style=flat-square)
![Language](https://img.shields.io/badge/bahasa-Indonesia-046670?style=flat-square)

**Pengujian teknis dengan data sintetis, bukan perangkat medis, belum tervalidasi klinis, dan tidak untuk diagnosis atau penentuan terapi.**
</div>

> **Keselamatan:** Jika muncul gejala stroke mendadak atau gangguan napas, cari pertolongan darurat ke IGD. Aplikasi ini tidak menentukan apakah pasien aman menelan, tidak memilih level IDDSI, tidak mengubah obat, dan tidak menggantikan tenaga kesehatan.

## Daftar Isi

1. [Tentang aplikasi](#1-tentang-aplikasi)
2. [Tujuan dan pengguna](#2-tujuan-dan-pengguna)
3. [Fitur dan statusnya](#3-fitur-dan-statusnya)
4. [Alur penggunaan harian](#4-alur-penggunaan-harian)
5. [Panduan ringkas pengasuh](#5-panduan-ringkas-pengasuh)
6. [Cek label NutriBestie dan Nutri-Level](#6-cek-label-nutribestie-dan-nutri-level)
7. [Arsitektur dan alur data](#7-arsitektur-dan-alur-data)
8. [Instalasi di GitHub Pages](#8-instalasi-di-github-pages)
9. [Alternatif hosting dan mode luring](#9-alternatif-hosting-dan-mode-luring)
10. [AI dan server opsional](#10-ai-dan-server-opsional)
11. [Data, privasi dan cadangan](#11-data-privasi-dan-cadangan)
12. [Aksesibilitas dan desain](#12-aksesibilitas-dan-desain)
13. [Struktur repositori](#13-struktur-repositori)
14. [Pengujian dan mutu](#14-pengujian-dan-mutu)
15. [Pemasangan versi baru dan rollback](#15-pemasangan-versi-baru-dan-rollback)
16. [Pemecahan masalah dan FAQ](#16-pemecahan-masalah-dan-faq)
17. [Keterbatasan, risiko dan roadmap](#17-keterbatasan-risiko-dan-roadmap)
18. [Rujukan, atribusi dan hak penggunaan](#18-rujukan-atribusi-dan-hak-penggunaan)

## 1. Tentang aplikasi

**SANTAP** adalah aplikasi web sederhana untuk membantu keluarga mendokumentasikan perawatan gizi di rumah sesuai rencana yang telah diberikan oleh tenaga kesehatan. Pengasuh dapat mencatat makanan dan cairan yang diberikan, perawatan mulut, berat badan yang diukur langsung, jadwal kontrol, dan materi edukasi.

SANTAP memakai konsep **Buku Rawat + Teman Harian**, dengan tujuh bab dan ringkasan aktivitas sehari-hari. Aplikasi bekerja tanpa akun pengguna dan menyimpan catatan pada browser/perangkat yang digunakan.

| Informasi | Keterangan |
|---|---|
| Versi | **6.0-beta5.13**, kandidat pengujian |
| Jenis | Website statis dan Progressive Web App (PWA) |
| Bahasa antarmuka | Indonesia |
| Teknologi | HTML, CSS, JavaScript; PHP **opsional** dan tidak disarankan diaktifkan untuk publik |
| Penyimpanan utama | `localStorage`, awalan kunci `pulih_` |
| Sinkronisasi otomatis | **Tidak tersedia** |
| Penggunaan klinis | **Belum divalidasi**, tidak menggantikan pemeriksaan klinis |
| Biaya layanan AI | Tidak wajib; mode salin prompt menggunakan akun AI milik pengguna |

## 2. Tujuan dan pengguna

**Tujuan:** membantu pengasuh menyiapkan catatan yang lebih terstruktur untuk dibahas dengan tenaga kesehatan saat kontrol, tanpa mengganti kewenangan klinis.

| Pengguna | Aktivitas yang sesuai |
|---|---|
| **Pengasuh keluarga** | Melihat rencana yang sudah ditetapkan, mencatat kegiatan dan menyiapkan laporan kontrol |
| **Tenaga kesehatan** | Meninjau laporan yang dibawa pasien/keluarga dan menentukan tindak lanjut melalui pelayanan biasa |
| **Pengelola/pengembang** | Menguji fungsi dan memperbaiki aplikasi memakai data sintetis |

Tidak ada akun atau **peran PLP/tendik sebagai pengguna aplikasi**. Jabatan PLP pada atribusi pengembang tetap dipertahankan.

## 3. Fitur dan statusnya

| Bab atau fitur | Kegunaan | Batas penting |
|---|---|---|
| **1. Ukur** | Estimasi antropometri dan informasi metode | Persamaan yang belum diverifikasi tidak digunakan sebagai keputusan klinis |
| **2. Tekstur** | Mencatat status oral, level makanan/cairan, penetap dan tanggal | Level IDDSI **ditentukan tenaga kesehatan**, bukan aplikasi |
| **3. Menu** | Mencatat menu dari rencana petugas | Bukan generator resep medis atau penjamin kesesuaian tekstur |
| **4. Label** | Memasukkan informasi label, natrium, alergen dan BTP | Angka tidak terbaca tidak ditebak; Nutri-Level bersifat estimasi terbatas |
| **5. Harian** | Catatan makan, minum, timbang, perawatan mulut dan pengamatan saat makan/menelan serta cari/filter riwayat | Pengamatan bukan diagnosis atau penilaian aman menelan; catatan tidak lengkap bukan berarti tidak terjadi kesulitan |
| **6. Kelas** | Materi pengenalan dan kuis | Materi masih membutuhkan peninjauan klinis |
| **7. Tanya** | Edukasi NutriBestie melalui salin prompt atau layanan opsional | Bukan konsultasi medis darurat |
| **Vitamin K** | Catatan opsional bila ada resep warfarin | Tidak mengubah dosis atau pengobatan |
| **Cek Diri Pengasuh** | Refleksi kondisi pengasuh | Tidak menghasilkan diagnosis psikologis |
| **Jadwal Kontrol** | Catatan jadwal dan ekspor `.ics` | Tanpa notifikasi server |
| **Laporan Kontrol** | Ringkasan 7/14/30 hari, rincian tanggal, dan pengamatan makan/menelan yang tercatat | Tidak menghitung status gizi, menilai disfagia, atau menetapkan terapi |
| **Cadangan Data** | Ekspor-impor berkas `.santap` terenkripsi | Impor **mengganti** data lokal, bukan menggabungkan |
| **Pengaman Dua Tab** | Memperingatkan saat ada perubahan catatan dari tab lain | Perlindungan best-effort, bukan sinkronisasi |

Fitur di atas tersedia dalam source. Status pengujian masing-masing dicatat dalam `TEST_REPORT.md`.

### Pembaruan untuk pengasuh awam (beta5.13)

Saat pertama menggunakan aplikasi, buka **Beranda** lalu pilih **Catat makan**, **Catat minum dan perawatan mulut**, atau **Catat kejadian saat makan**. Alternatifnya, tekan tab bawah **Catat** untuk memilih jenis catatan. Semua modul lama tetap dapat diakses melalui navigasi yang sudah ada.

**Cadangkan / pulihkan data:** Menu atas **Keamanan dan Privasi** menyediakan fungsi cadangan terenkripsi dan pemulihan. Ringkasan hanya digunakan untuk menyiapkan laporan. Pilihan **Hapus seluruh catatan** berada dalam panel tertutup pada Keamanan dan Privasi; pengasuh wajib membuka panel, mencentang pernyataan, lalu mengonfirmasi dua kali. Tindakan penghapusan tidak dapat dibatalkan tanpa cadangan yang valid.

**Mulai cepat:** Menu Panduan kini memiliki petunjuk tiga langkah. Pemeriksaan offline yang sudah ada tetap tersedia. Menu Catat baru bukan penyimpanan baru, tetapi jalan masuk ke formulir lama. Data lokal dan format cadangan `.santap` tetap sama.

**Batas:** perubahan UI belum diuji bersama pengasuh asli dan belum mencakup penyederhanaan formulir label. Tidak ada perubahan algoritma gizi atau ketentuan IDDSI.

## 4. Alur penggunaan harian

```mermaid
flowchart TD
  A[Tenaga kesehatan menetapkan rencana gizi] --> B[Pengasuh mencatat rencana di SANTAP]
  B --> C{Izin pemberian melalui mulut tercatat?}
  C -->|Tidak| D[Jangan gunakan alur catatan pemberian oral]
  C -->|Ya, sesuai rencana petugas| E[Catat menu, makan dan minum dengan persyaratan terpisah]
  E --> F[Catat timbang, perawatan mulut dan jadwal kontrol]
  F --> G[Buat laporan 7, 14 atau 30 hari]
  G --> H[Bawa ringkasan kepada tenaga kesehatan]
```

Diagram ini adalah **alur produk**, bukan protokol terapi. Kehadiran dokumen rencana di aplikasi tidak membuktikan kondisi menelan aman.

## 5. Panduan ringkas pengasuh

1. Buka menu **Rencana diet**. Masukkan status izin makan/minum melalui mulut, level IDDSI yang telah ditetapkan, nama penetap dan tanggal. Jangan memilih level sendiri.
2. Buka **Harian** untuk mencatat jumlah yang disajikan/diminum, timbang langsung, serta checklist perawatan mulut. Bila rencana cairan tidak lengkap, pencatatan minum ditolak.
3. Buka **Menu** hanya jika rencana makanan tercatat lengkap dan sesuai petugas. Jika rencana berubah, menu lama menjadi riwayat dan harus diperiksa ulang.
4. Buka **Catatan makan > Catatan pengamatan makan dan menelan** bila ada kejadian yang terlihat. Pilih tanggal, kapan terjadi, dan jenis pengamatan, tanpa memasukkan identitas pribadi. Kolom **Sudah disampaikan** hanya dicentang bila kejadian memang telah disampaikan kepada tenaga kesehatan. Jika salah memasukkan catatan, pilih **Ubah** pada riwayat, koreksi, lalu **Simpan perubahan**. Pilih **Batal perubahan** jika tidak ingin menyimpan koreksi. Tombol **Hapus** sekarang meminta konfirmasi sebelum menghapus satu entri.
5. Buka **Cek label** untuk membaca natrium dan informasi produk. Periksa kembali angka terhadap kemasan asli.
6. Buka **Ringkasan**, pilih **7, 14, atau 30 hari**, lalu salin atau cetak laporan. Hari tanpa catatan bukan berarti pasien tidak makan atau tidak minum.
7. Buka **Cadangkan dan pindahkan catatan** untuk membuat salinan terenkripsi sebelum mengganti perangkat atau memperbarui aplikasi.

Untuk panduan tombol per halaman dan arti istilah, lihat halaman **Panduan** di dalam aplikasi.


### Filter rentang tanggal v6.0-beta5.11

Pada **Riwayat pengamatan**, isi **Mulai tanggal** atau **Sampai tanggal** (atau keduanya) untuk melihat catatan sesuai periode, termasuk tanggal awal dan akhir. Filter periode dapat digabung dengan pencarian teks, jenis kejadian, dan status penyampaian. Jika tanggal mulai lebih akhir daripada tanggal akhir, aplikasi menampilkan peringatan dan tidak menampilkan hasil sampai diperbaiki. **Hapus filter** mengosongkan semua filter sekaligus. Filter bekerja di browser, tidak menulis data atau mengirim catatan ke server. Hasil nihil tidak membuktikan tidak ada keluhan menelan.

Untuk GitHub Pages, gunakan **paket runtime saja** (14 berkas) dan ekstrak sebelum mengunggah isinya. Simpan laporan pengujian serta endpoint PHP opsional dalam arsip internal, bukan pada repository publik. Pembagian arsip engineering dijaga maksimal 90 berkas per bagian. Backup data pengasuh tidak boleh diunggah ke repository.

### Fitur pengamatan v6.0-beta5.7 sampai v6.0-beta5.10

Fitur berada pada **Catatan makan**, tanpa menu atau peran pengguna baru. Teks pengamatan dibatasi 280 karakter. Pilihan kejadian adalah kategori observasi pengasuh, **bukan** klasifikasi penyakit. Riwayat dapat ditinjau hingga **500 catatan** lewat tombol **Lebih baru** dan **Lebih lama** (30 per halaman), **dikoreksi dengan tombol Ubah** termasuk pada halaman lama, dibatalkan tanpa menyimpan dengan **Batal perubahan**, dan dihapus setelah konfirmasi eksplisit. Tampilan halaman hanya membaca data, tidak menghapus atau memindahkan catatan; bila catatan pada halaman terakhir dihapus, halaman sebelumnya ditampilkan secara otomatis. Koreksi baru muncul dalam laporan kontrol saat laporan dibuat ulang. Jika ruang penyimpanan penuh atau tab lain mengunci perubahan, catatan sebelumnya tetap disimpan dan formulir koreksi tidak direset. Laporan kontrol menampilkan pengamatan sesuai tanggal; tidak ada catatan **tidak berarti** tidak ada kejadian. Jangan mengubah menu, obat, atau level IDDSI berdasarkan pengamatan atau hasil aplikasi.

**Baru v6.0-beta5.10, pencarian dan penyaringan riwayat:** Pada bagian **Riwayat pengamatan**, ketik kata kunci pada **Cari tanggal, kejadian, atau catatan**. Pencarian menerima sebagian tanggal format `YYYY-MM-DD`, jenis kejadian, waktu kejadian, atau teks catatan, tanpa membedakan huruf besar/kecil. Pilih **Jenis kejadian** dan **Status penyampaian** jika ingin mempersempit hasil; ketiganya digabungkan. Daftar menampilkan 30 hasil per halaman, sementara **Hasil pencarian: X dari Y catatan** menunjukkan jumlah yang cocok dan jumlah keseluruhan. Tekan **Hapus filter** untuk kembali menampilkan semuanya. Filter hanya mengubah tampilan, tidak menyimpan kata kunci atau mengirim data keluar. Semua entri yang cocok tetap dapat dipilih **Ubah** atau **Hapus** dengan perlindungan yang sama. Jika setelah koreksi entri tidak lagi cocok dengan filter, aplikasi memberi pesan agar filter dihapus untuk melihat entri tersebut. Status **Belum ditandai** bukan bukti kejadian belum disampaikan; hanya berarti kotaknya belum ditandai pengasuh. Apabila data lokal rusak, filter tidak akan menyembunyikan peringatan pemulihan.

Dalam kondisi tersedak berat, gangguan napas, atau gejala stroke mendadak, segera cari pertolongan darurat. Untuk kejadian menelan yang mengkhawatirkan, segera hubungi tenaga kesehatan. Validasi konten oleh tenaga berkompeten disfagia belum selesai.

Rujukan konteks: [IDDSI Framework](https://www.iddsi.org/standards/framework) dan [NICE NG236, rekomendasi rehabilitasi stroke](https://www.nice.org.uk/guidance/ng236/chapter/Recommendations). Kedua sumber bukan bukti bahwa aplikasi atau menu pasien telah divalidasi.

## 6. Cek label NutriBestie dan Nutri-Level

### Hal yang dihitung

Angka energi, gula total, lemak dan natrium mengikuti **satuan per sajian yang dimasukkan**. Untuk minuman, kriteria Nutri-Level menggunakan kandungan **per 100 ml produk siap konsumsi**, bukan berat serbuk kering.

### Perubahan penting pada v6.0-beta5.4 (dipertahankan)

PerBPOM Nomor 10 Tahun 2026 Lampiran V menyatakan bahwa gula untuk Nutri-Level tidak termasuk **laktosa**. Karena itu, kolom **Gula (g)** tetap menampung gula sesuai label, tetapi penilaian Nutri-Level sekarang memerlukan status laktosa:

- **Belum diketahui:** huruf Nutri-Level **tidak ditampilkan**.
- **Tidak ada laktosa dalam angka gula, sudah diperiksa:** gula label dapat digunakan sebagai input estimasi.
- **Ada laktosa, jumlahnya diketahui dan terverifikasi:** isi jumlah laktosa **per sajian** agar dikurangkan secara deterministik dari gula label. Nilainya harus antara nol dan gula total.

Jika jumlah laktosa belum diketahui, **jangan mengarang, menaksir dari foto, atau menganggapnya nol**. Saat membaca produk berikutnya, status ini kembali ke **Belum diketahui**.

Jika komposisi belum tersedia dan hasil teoritis rendah, aplikasi juga menahan penentuan Level A/B karena keberadaan BTP pemanis belum dapat diperiksa. Pernyataan bebas pemanis dari satu label belum menjamin seluruh kemungkinan *carry over*.

| Parameter | A | B | C | D |
|---|---:|---:|---:|---:|
| Gula selain laktosa (g/100 ml) | ≤ 0,5 | >0,5 s.d. 6,0 | >6,0 s.d. 12,5 | >12,5 |
| Natrium (mg/100 ml) | ≤ 5 | >5 s.d. 120 | >120 s.d. 500 | >500 |
| Lemak total (g/100 ml) | ≤ 0,5 | >0,5 s.d. 3,0 | >3,0 s.d. 17 | >17 |

Susu cair *plain* dan susu bubuk *plain* tertentu dikecualikan dari syarat lemak total berdasarkan ketentuan. Pilihan pengecualian pada SANTAP harus diperiksa terhadap identitas produk, bukan hanya nama dagang.

**Batas keandalan:** kalkulator ini merupakan **estimasi edukatif**, bukan logo atau sertifikasi Nutri-Level resmi dari BPOM. Data laktosa, status pemanis, dan klasifikasi produk memerlukan verifikasi yang sesuai. Tidak ada klaim bahwa aplikasi telah lulus audit regulatori penuh.

## 7. Arsitektur dan alur data

```mermaid
flowchart TB
  U[Pengasuh dalam browser] --> UI[index.html: antarmuka dan mesin label]
  UI --> G[santap-v6.js: jurnal, menu, kelas]
  UI --> L[santap-laporan.js: laporan lokal]
  UI --> O[santap-observasi.js: pengamatan saat makan dan menelan]
  UI --> H[santap-storage-health.js: pemeriksaan integritas data lokal]
  H --> S
  UI --> B[santap-backup.js: cadangan terenkripsi]
  UI --> T[santap-tab-guard.js: peringatan lintas tab]
  UI --> S[(localStorage: kunci pulih_)]
  O --> S
  L --> S
  UI --> W[sw.js: cache berkas statis]
  UI -. opsional, jangan aktifkan publik tanpa audit keamanan .-> API[PHP server opsional: AI label dan chat]
```

Semua modul pencatatan utama berjalan di browser. `sw.js` melakukan cache **aset aplikasi**, bukan sinkronisasi berkas pasien. Backend PHP dan penyedia AI pihak ketiga **tidak diperlukan** untuk penggunaan buku rawat serta mode salin prompt.

## 8. Instalasi di GitHub Pages

> Gunakan **data sintetis** untuk pengujian. Jangan mengunggah berkas pasien, rahasia, kunci API, atau berkas konfigurasi PHP ke GitHub.

1. Buka paket ZIP dan masuk ke folder `santap/`.
2. Siapkan repository GitHub untuk aplikasi statis. Tempatkan **isi berkas runtime**, bukan ZIP, di akar branch yang digunakan untuk Pages.
3. Berkas runtime minimal: `index.html`, `santap-storage-health.js`, `santap-tab-guard.js`, `santap-v6.js`, `santap-backup.js`, `santap-laporan.js`, **`santap-observasi.js`**, `sw.js`, `manifest.webmanifest`, `icon.svg`, `.nojekyll`.
4. Buka **Settings > Pages**, pilih **Deploy from a branch**, lalu pilih branch dan `/ (root)` sesuai konfigurasi repo.
5. Akses situs melalui HTTPS setelah Pages selesai menerbitkan.
6. Pastikan halaman terbuka, menu berfungsi, data sintetis dapat disimpan, laporan dapat dibuat, dan berkas PWA diperbarui.

**Jangan mengunggah ke situs publik:** `server-opsional/`, `tests/`, data pasien, atau kredensial API. `README.md`, `CHANGELOG.md` dan berkas audit boleh disimpan dalam **repo pengembangan privat** bila sesuai pengaturan akses. GitHub Pages **tidak menjalankan PHP**.

### Periksa kesiapan offline (beta5.12)

Pada halaman **Panduan**, tekan **Periksa kesiapan offline**. Aplikasi membaca status service worker serta keberadaan **10 berkas statis** dalam cache versi ini. Status yang mungkin muncul: browser tidak mendukung, alamat tidak aman, service worker belum aktif, cache belum lengkap, halaman belum dikendalikan, atau berkas dasar tersedia.

Pemeriksaan ini **tidak** mengakses catatan pasien, tidak memanggil layanan AI, tidak menulis `localStorage`, dan tidak menjamin website dapat dibuka kembali tanpa koneksi. Untuk verifikasi yang sesungguhnya, selesaikan pemuatan website pada HTTPS, tutup dan buka kembali setelah mematikan internet, lalu cek beranda, navigasi, jurnal sintetis, serta mode terang/gelap. Hindari menghapus data situs. Saat browser melaporkan offline, SANTAP menampilkan peringatan. Indikator tersebut tidak menguji koneksi internet secara aktif.

## 9. Alternatif hosting dan mode luring

- Hosting statis HTTPS seperti Cloudflare Pages secara umum dapat melayani aplikasi ini jika berkas runtime dan path relatif dipertahankan. **Belum diuji sebagai target rilis dalam batch ini**.
- Hosting PHP hanya diperlukan untuk integrasi AI server. Endpoint saat ini **belum memiliki autentikasi pengguna**, sehingga **jangan dipublikasikan** sebagai layanan publik.
- Untuk PWA, akses situs **online terlebih dahulu**. Kemudian pilih **Instal aplikasi** atau **Tambahkan ke layar utama** bila tersedia pada browser Anda.
- Setelah aset ter-cache, bagian statis dapat digunakan saat koneksi terputus. Foto label melalui server, AI otomatis, dan aset eksternal memerlukan jaringan.
- Pengujian PWA offline pada HTTPS perangkat nyata belum tercatat sebagai PASS rilis.

## 10. AI dan server opsional

SANTAP mendukung dua pendekatan berbeda:

1. **Salin prompt ke AI milik pengguna:** tidak membutuhkan kunci API di aplikasi. Pengguna perlu meninjau ulang keluaran AI dan **tidak mengirim identitas atau catatan pasien**.
2. **Endpoint PHP opsional:** berkas contoh berada di `server-opsional/api/`. Endpoint `chat.php` dan `label.php` **belum dilindungi autentikasi pengguna**. Jangan dipasang untuk penggunaan publik sampai dilakukan hardening dan pengujian akses yang terotorisasi.

Foto label atau masukan AI merupakan **data tidak dipercaya**. Pastikan angka, takaran saji, komposisi, dan alergen cocok dengan informasi pada kemasan. Jangan menjadikan chatbot jalur triase stroke atau terapi medis.

## 11. Data, privasi dan cadangan

| Topik | Keadaan aktual |
|---|---|
| Data catatan aktif | `localStorage` pada browser, **belum dienkripsi saat tersimpan** |
| Akun atau login | Tidak ada |
| Cadangan berkas | `.santap` terenkripsi menggunakan AES-256-GCM, PBKDF2-SHA256 |
| Kata sandi cadangan | Tidak disimpan aplikasi; minimal 12 karakter |
| Impor cadangan | Mengganti seluruh data SANTAP pada perangkat tujuan setelah persetujuan |
| Berbagi otomatis | Tidak ada sinkronisasi server untuk jurnal |
| Koneksi eksternal | Font web dan AI opsional bila digunakan; jangan mengklaim sistem sepenuhnya tanpa koneksi eksternal |

**Cara mencadangkan:** buka Ringkasan, buat kata sandi yang kuat, unduh berkas `.santap`, simpan secara aman, dan pastikan proses impor dapat diuji dengan **data sintetis**. Jangan kirim berkas dan kata sandinya bersama-sama.

### Pembaruan tanggal harian dan konteks laporan (beta5.6)

- Jika SANTAP tetap terbuka melewati tengah malam, setelah aplikasi kembali aktif tanggal bawaan pencatatan makan, minum, timbang, catatan Vitamin K, dan perencana menu diperbarui ke tanggal lokal perangkat. Ringkasan dan grafik tujuh hari ikut disegarkan.
- **Tanggal yang dipilih sendiri tidak diubah otomatis.** Pastikan tanggal benar sebelum menekan Simpan, terutama ketika mencatat kejadian hari sebelumnya.
- Laporan Kontrol 7, 14, atau 30 hari menjelaskan bahwa **rencana diet yang ditampilkan adalah rencana yang tersimpan saat laporan dibuat**, bukan catatan resmi seluruh perubahan rencana pada periode tersebut. Bawa dokumen resep asli saat kontrol.
- Pergantian tanggal tidak mengirim data ke server atau mengubah catatan yang sudah tersimpan. Data tetap berada pada browser pengguna.

### Jika catatan lokal rusak (FIX-03, beta5.5)

SANTAP memeriksa JSON dan jenis data paling luar pada kategori catatan penyimpanan lokal saat aplikasi dibuka serta sebelum menyimpan. Jika ada kategori yang rusak, muncul peringatan **"Catatan perangkat perlu diperiksa"** dan perubahan catatan diblokir. **Data yang rusak tidak dihapus, tidak direset otomatis, dan tidak diganti diam-diam dengan catatan kosong.** Panel tampilan dapat menampilkan nilai bawaan sementara, tetapi itu **bukan** berarti catatan asli hilang.

1. **Jangan** tekan hapus data situs, bersihkan `localStorage`, atau menyimpan catatan baru di tab yang sedang bermasalah.
2. Buka **Keamanan dan Privasi → Cadangkan dan pindahkan catatan**. Pada browser HTTPS yang mendukung WebCrypto, isi kata sandi minimal 12 karakter dan pilih **Unduh salinan darurat terenkripsi**. Simpan berkas `.santap-darurat` dan kata sandinya secara terpisah. Berkas ini berisi teks data mentah yang mungkin rusak, hanya untuk pemeriksaan manual pihak tepercaya, **tidak dapat diimpor langsung** sebagai cadangan normal.
3. Jika sebelumnya memiliki berkas cadangan normal **`.santap`** yang sehat, Anda dapat memulihkannya setelah membaca peringatan dan menyetujui penggantian **seluruh** catatan lokal. **Data yang dicatat setelah cadangan lama dibuat tidak otomatis ikut dipulihkan.**
4. Jika tidak punya cadangan yang sehat, hentikan perubahan data dan minta bantuan pengelola tepercaya. SANTAP tidak melakukan perbaikan otomatis atas catatan bermasalah.
5. Setelah pemulihan berhasil, muat ulang aplikasi. Penguncian pada tab saat ini tetap berlaku sampai reload agar data lama tidak disimpan kembali.

**Batas perlindungan:** pemeriksaan ini mendeteksi JSON tidak terbaca, ukuran tidak wajar, dan jenis data paling luar yang keliru pada kategori kesehatan. Preferensi tema tidak mengunci catatan. Ini **belum memvalidasi semua isi catatan secara klinis atau seluruh struktur bersarang**. Salinan darurat terenkripsi melindungi berkas unduhan, tetapi catatan aktif di browser tetap tidak terenkripsi.

**Cara menghapus:** gunakan fitur penghapusan data SANTAP setelah memastikan data boleh dihapus. Menghapus data browser atau menggunakan mode privat dapat menghilangkan catatan tanpa pemulihan. Jangan membersihkan data situs hanya untuk menyegarkan cache PWA.

Catatan pengamatan makan dan menelan disimpan di kunci `pulih_swallowObservations`. Catatan ini termasuk cadangan terenkripsi dan laporan 7/14/30 hari. **Impor cadangan lama** yang tidak memuat kategori baru akan mengosongkan kategori pengamatan pada perangkat tujuan setelah persetujuan mengganti seluruh data. Cadangkan data perangkat tujuan terlebih dahulu.

Untuk perangkat bersama, gunakan kunci layar/perangkat pribadi dan hindari catatan kesehatan yang dapat mengidentifikasi seseorang saat pengujian beta. Data kesehatan termasuk data pribadi spesifik yang membutuhkan tata kelola sesuai aturan yang berlaku.

## 12. Aksesibilitas dan desain

- Konsep visual: **Buku Rawat + Teman Harian**, bukan dashboard administratif.
- Desain token dan dokumentasi palet ada di `design-system/MASTER.md`.
- Footer memakai ikon semantik berbeda pada setiap tautan, tanpa garis bawah, dengan warna hover dan indikator fokus keyboard.
- Periksa penggunaan pada lebar **360, 390, 768, 1440 px**, keyboard, pembaca layar, dan mode terang/gelap.
- Pemeriksaan teknis historis **tidak sama dengan sertifikasi WCAG** atau pengujian kegunaan nyata bersama pengasuh lansia.

## 13. Struktur repositori

```text
santap/
├── index.html                 # UI dan mesin baca label
├── santap-v6.js               # Fitur Buku Rawat v6
├── santap-laporan.js          # Laporan kontrol lokal
├── santap-observasi.js        # Jurnal pengamatan non-diagnostik pengasuh
├── santap-storage-health.js     # Deteksi JSON/tipe data bermasalah dan kunci tulis
├── santap-backup.js           # Ekspor/impor data terenkripsi
├── santap-tab-guard.js        # Peringatan perubahan lintas tab, termasuk catatan pengamatan
├── sw.js                      # Cache statis PWA
├── santap-pwa.js              # Diagnostik mode luring dan registrasi service worker
├── manifest.webmanifest       # Identitas PWA
├── icon.svg                   # Ikon aplikasi
├── .nojekyll                  # Opsi GitHub Pages
├── README.md                  # Panduan repositori ini
├── CHANGELOG.md               # Riwayat perubahan
├── TEST_REPORT.md             # Bukti pengujian kandidat
├── SANTAP_PROJECT_STATE.md    # Checkpoint aplikasi
├── BUILD_MANIFEST.json        # Hash dan ukuran berkas
├── CODE_MAP.md                # Peta dependensi sumber
├── design-system/MASTER.md    # Sistem desain
├── tests/                     # Fixture dan hasil pengujian historis/kandidat
└── server-opsional/           # Contoh server PHP; tidak untuk publik tanpa hardening
```

File dalam `tests/` bukan runtime aplikasi dan tidak diperlukan saat menerbitkan website statis.

## 14. Pengujian dan mutu

Prinsip pengujian POLKESRAYA AI ENGINEERING: bedakan **PASS** dari uji aktual, **STATIC** untuk inspeksi kode, **NOT_RUN** untuk pemeriksaan yang belum dijalankan, dan **BLOCKED** untuk prasyarat yang belum tersedia.

| Gate | Status kandidat | Catatan |
|---|---|---|
| Diagnostik PWA beta5.12 | **11/11 Chromium sintetis PASS** | Cache dan service worker dimock, bukan uji HTTPS nyata; `tests/S512_PWA_RESULTS.json` |
| Simulasi SW beta5.12 | **8/8 Node VM PASS** | Bukan perilaku offline aktual; `tests/S512_SW_RESULTS.json` |
| UI checker beta5.12 | **11/11 Chromium terisolasi PASS** | `tests/S512_UI_RESULTS.json`, termasuk dua viewport dan mode gelap |
| Pencarian/filter pengamatan (beta5.10) | **20/20 browser terfokus PASS** | Data sintetis, tanpa server; lihat `tests/S510_BROWSER_RESULTS.json` |
| Regresi riwayat 500 catatan (beta5.10) | **18/18 browser terfokus PASS** | Bukan uji pengasuh nyata; lihat `tests/S510_PG_BROWSER_RESULTS.json` |
| Pemeriksaan sintaks dan regresi kode | Lihat `TEST_REPORT.md` | Hasil terkait hash kandidat |
| FIX-02: kasus laktosa dan Nutri-Level | Lihat `tests/FIX02_UNIT_RESULTS.json` | Input sintetis dan pemeriksaan batas |
| FIX-02: antarmuka browser | Lihat `tests/FIX02_BROWSER_RESULTS.json` | Browser terisolasi, bukan pengujian situs produksi |
| PWA offline HTTPS nyata | **NOT_RUN** | Membutuhkan pengujian pada hosting sebenarnya |
| Ahli gizi dan kompetensi disfagia | **BLOCKED** | Persetujuan substansi belum diperoleh |
| Pengujian pengasuh dan kelayakan publik | **BLOCKED** | Tidak boleh disimpulkan dari fixture sintetis |

Pengujian tidak dilakukan menggunakan data pasien nyata. Audit satu model bukan audit independen.

## 15. Pemasangan versi baru dan rollback

**Sebelum upgrade:**

1. Simpan source versi terpasang dan catat versinya.
2. Cadangkan catatan lokal menggunakan ekspor terenkripsi; uji pemulihan dengan data uji.
3. Uji kandidat di staging HTTPS sebelum mengganti situs operasional.
4. Ganti **seluruh aset statis** yang terkait, termasuk `index.html` dan `sw.js`, agar tidak menggunakan campuran versi cache.
5. Muat ulang setelah PWA memperbarui service worker. **Jangan hapus `localStorage` untuk memperbarui tampilan**.

**Rollback beta5.13:** pulihkan seluruh 14 berkas runtime **v6.0-beta5.12**, termasuk `index.html`, seluruh JS dan `sw.js`. Pastikan cadangan `.santap` tersimpan dengan aman sebelum upgrade. Tidak ada perubahan struktur data maupun format enkripsi. Setelah rollback, pintasan Catat dan lokasi cadangan kembali mengikuti UI lama. Jangan hapus `localStorage`.

**Rollback beta5.12:** pulihkan seluruh 13 berkas runtime **v6.0-beta5.11** dari salinan sebelumnya, termasuk `index.html`, `sw.js` dan semua JS. Fitur pemeriksaan kesiapan offline tidak tersedia di versi lama. Tidak ada perubahan skema data atau format `.santap`; jangan menghapus `localStorage`.

**Rollback beta5.11:** pulihkan seluruh aset runtime v6.0-beta5.10 pada staging dan periksa cache PWA. Data pengamatan dan cadangan `.santap` tidak berubah. Filter tanggal tidak tersedia pada versi lama; jangan hapus `localStorage`.

**Rollback beta5.10:** pulihkan semua aset statis **v6.0-beta5.9** dari salinan sebelumnya, termasuk service worker, lalu uji kembali fitur jurnal dan laporan. Skema pengamatan serta format `.santap` v1 tidak berubah, sehingga tidak ada migrasi data. Versi beta5.9 tidak memiliki filter baru, tetapi tetap memiliki navigasi 30 catatan per halaman. Jangan menghapus `localStorage` untuk mengganti cache, dan jangan melakukan migrasi atau penghapusan destruktif tanpa persetujuan eksplisit.

## 16. Pemecahan masalah dan FAQ

<details>
<summary><strong>Kenapa Nutri-Level tidak muncul?</strong></summary>

Pastikan jenis produk adalah minuman, volume siap minum per sajian terisi, angka zat gizi tersedia, **status laktosa terverifikasi**, dan komposisi/BTP pemanis cukup jelas. Jika tidak ada data laktosa yang dapat dipercaya, jangan memaksakan level.
</details>

<details>
<summary><strong>Apakah SANTAP menentukan makanan aman ditelan?</strong></summary>

Tidak. Status oral, tekstur makanan dan kekentalan cairan harus berasal dari rencana tenaga kesehatan. SANTAP hanya mencatat.
</details>

<details>
<summary><strong>Kenapa catatan tidak muncul di ponsel lain?</strong></summary>

Penyimpanan utama berada pada browser perangkat masing-masing. Gunakan fitur ekspor-impor `.santap` terenkripsi secara hati-hati. Tidak ada sinkronisasi otomatis.
</details>

<details>
<summary><strong>Apa yang harus dilakukan bila tombol simpan gagal?</strong></summary>

Jangan tutup formulir sebelum membaca pesan. Periksa penyimpanan browser, kapasitas perangkat, dan pembatasan mode privat. Jangan menghapus data lama untuk mencoba menyimpan ulang.
</details>

<details>
<summary><strong>Apakah GitHub Pages dapat menjalankan AI otomatis?</strong></summary>

Tidak. GitHub Pages menjalankan berkas statis, bukan endpoint PHP. Pengguna tetap dapat menyalin prompt ke AI miliknya. Endpoint contoh belum aman untuk dipublikasikan.
</details>

<details>
<summary><strong>Bagaimana bila tampilan lama masih muncul?</strong></summary>

Saat online, muat ulang aplikasi dan buka kembali sesudah service worker mendapatkan versi cache baru. Jangan menghapus semua data situs karena catatan lokal dapat ikut terhapus.
</details>

## 17. Keterbatasan, risiko dan roadmap

**Masih terbuka:** validasi populasi formula antropometri, ketepatan historis rencana diet pada laporan periode, pemeriksaan bahasa gejala darurat, keamanan endpoint PHP, serta pengujian nyata PWA/aksesibilitas/pengasuh.

**Rencana prioritas:**

1. **FIX-03 tahap berikutnya:** validasi struktur isi catatan yang lebih mendalam, setelah fixture kompatibilitas data lama tersedia dan disetujui.
2. Penguatan keamanan endpoint opsional sebelum boleh diaktifkan publik.
3. Validasi aturan Nutri-Level, antropometri, IDDSI dan konten pengasuh oleh pihak kompeten.
4. UAT pengasuh dan pemulihan data di staging HTTPS, tanpa data pasien nyata.
5. Tinjau dan validasi bersama tenaga kesehatan kompeten seluruh alur **Catatan pengamatan makan dan menelan** yang telah ada sejak beta5.7, tanpa membuat diagnosis atau mengubah IDDSI otomatis.

SANTAP tetap berstatus **CANDIDATE / BETA** sampai semua gate wajib yang relevan memiliki bukti.

## 18. Rujukan, atribusi dan hak penggunaan

### Rujukan utama

- [Peraturan BPOM Nomor 10 Tahun 2026 tentang Informasi Nilai Gizi pada Label Pangan Olahan, JDIH BPK](https://peraturan.bpk.go.id/Details/357840/peraturan-bpom-no-10-tahun-2026-informasi-nilai-gizi-pada-label-pangan-olahan), terutama Lampiran V untuk Nutri-Level.
- [International Dysphagia Diet Standardisation Initiative (IDDSI)](https://iddsi.org/). Standar tekstur hanya diterapkan sesuai penetapan tenaga kesehatan.
- [Undang-Undang Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi](https://peraturan.bpk.go.id/Details/229798/uu-no-27-tahun-2022).
- Dokumentasi rujukan internal formula dan batasannya ada di halaman **Status formula** aplikasi.

### Pengembang

**Deddy Eko Heryanto, S.T.**  
Pranata Komputer Ahli Muda

**Yetti Wira Citerawati SY, S.Pd., S.Gz., M.Pd.**  
PLP Ahli Muda

**Poltekkes Kemenkes Palangka Raya**

### Penggunaan dan kontribusi

Atribusi pengembang tidak boleh dihapus. **Lisensi distribusi ulang source belum dinyatakan** dalam paket yang diperiksa. Jangan menganggap repositori ini otomatis memiliki lisensi open source. Penggunaan kode, formula, dan materi keilmuan di luar izin yang diberikan pemiliknya harus dikonfirmasi terlebih dahulu.

Untuk perubahan versi, baca [CHANGELOG.md](CHANGELOG.md); untuk hasil pengujian, lihat [TEST_REPORT.md](TEST_REPORT.md); untuk checkpoint, lihat [SANTAP_PROJECT_STATE.md](SANTAP_PROJECT_STATE.md).

---

<div align="center">
  <strong>SANTAP v6.0-beta5.13</strong><br>
  Prototipe untuk edukasi dan pencatatan yang belum divalidasi klinis.<br>
  <small>SMARTPROMPT.ID / POLKESRAYA AI ENGINEERING | Chat Edition v3.1-alpha3</small>
</div>
