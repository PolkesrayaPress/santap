# SANTAP v6.0-beta5.2 | Peta kode terfokus

Project ID SANTAP. Baseline sumber: v6.0-beta4. Coverage file aplikasi: index.html, santap-laporan.js, santap-v6.js, santap-backup.js, santap-tab-guard.js, sw.js, manifest.webmanifest, dua PHP opsional. Jalur dinamis, kode eksternal, dan keterkaitan runtime live tidak diaudit menyeluruh.

| Hubungan | Bukti statis dari source | Dampak |
|---|---|---|
| `index.html` -> `santap-laporan.js` | `<script src="santap-laporan.js" defer>` | Kontrol laporan baru di Ringkasan |
| `santap-laporan.js` -> `localStorage` | `pulih_meals`, `pulih_drink`, `pulih_weight`, `pulih_oralChecks`, `pulih_rx` | Baca saja, tidak menulis/menambah schema |
| `index.html` -> `santap-v6.js` | script defer existing | Mencatat jurnal, target dan catatan lain. Tidak diubah pada beta5 |
| `index.html` -> `santap-backup.js` | script defer existing | Berkas terenkripsi v1, `appVersion` metadata kini 6.0-beta5 |
| `sw.js` -> shell | daftar `SHELL` termasuk `santap-laporan.js` | Uji cache statis dan invalidasi cache lama |
| `santap-tab-guard.js` -> UI dan storage event | source existing | Pengaman best-effort lintas tab; tidak berubah |

**Pembatasan:** nama `pulih_*` merupakan ketergantungan langsung modul laporan pada schema penyimpanan existing. Modul gagal tertutup ketika record yang digunakan rusak, tidak menghapus data. Tidak ada klaim graph lengkap atau uji hosting HTTPS.

**Regresi terpengaruh:** format laporan, UI Ringkasan, CSS cetak, cache PWA, cadangan metadata versi; kode klinis dan endpoint PHP tetap identik dengan beta4 (perbandingan SHA-256).

## Dampak perubahan beta5.2 (AS-IS terverifikasi statis)

- `index.html` -> 17 ikon SVG dekoratif footer; tidak ada sumber jaringan baru. Teks dan tautan masih sama. `index.html` -> `santap-laporan.js` tetap dipakai pada Ringkasan.
- `santap-laporan.js` -> `pulih_meals`, `pulih_drink`, `pulih_weight`, `pulih_oralChecks`, `pulih_rx` (jalur baca) untuk ringkasan dan rincian tanggal. Tidak menambah schema atau menulis catatan.
- `sw.js` -> cache `index.html` dan `santap-laporan.js`; perubahan cache key dari beta5.1 ke beta5.2.
- `santap-backup.js` -> metadata versi beta5.2 tanpa perubahan format data.
- Source `santap-v6.js`, `santap-tab-guard.js`, `icon.svg`, manifest, dan endpoint PHP tidak diubah.
- Coverage ini terfokus pada dampak footer/laporan, bukan analisis dependensi semua JavaScript yang dinamis.

## Delta FIX-01 / beta5.3

- `index.html` -> `applyAI(cleanLabel(...))` untuk import foto/JSON; field produk lama dikosongkan sebelum setiap produk baru, angka `null` tetap kosong. Source path/kontrak endpoint PHP tidak diubah.
- `index.html` -> `store.set('rx'|'meals'|'prods')` sekarang write-then-commit: status UI dan state lokal diperbarui hanya setelah penyimpanan sukses. Input gagal dipertahankan agar dapat dicoba ulang.
- `index.html` -> status simpan antropometri: memberi pesan jika penyimpanan `vals` gagal.
- `santap-v6.js` -> `SANTAP_V6_BRIDGE.getRx()` (dependency): memakai rencana yang benar-benar sukses tersimpan; source v6 tidak diubah.
- `santap-laporan.js` -> localStorage: pembaca data lama, kontrak tidak berubah.
- `sw.js` -> cache shell versi beta5.3, untuk mencegah source beta5.2 tetap dipakai setelah pembaruan.
- Graph terbatas pada jalur yang ditelaah; dependensi dinamis dan hosting nyata belum diuji.

## Delta FIX-02 / beta5.4 (scope terbatas)

- `index.html` -> input status/angka laktosa `lbLacMode`, `lbLac` -> `nutriLevel(d,sweet)` -> penilaian estimasi. Semua edge EXTRACTED dari kode. Output untuk data tidak pasti menjadi "tidak dapat ditentukan".
- `index.html` -> tombol simpan produk -> mereset input laktosa untuk produk berikutnya; `applyAI` juga meresetnya.
- `sw.js` -> versi shell beta5.4 agar cache lama tidak mempertahankan antarmuka lama; `santap-backup.js` hanya mengubah metadata versi, bukan format enkripsi.
- `README.md` diganti dokumentasi komprehensif; tidak ada perubahan dependensi runtime lain.


## Delta FIX-03 / v6.0-beta5.5 (berdasarkan source)

- `index.html` -> `santap-storage-health.js` (**EXTRACTED**, tag script sinkron tepat sebelum kode aplikasi). Script memeriksa seluruh kunci `pulih_*` yang dikenal sebelum inisialisasi catatan utama.
- `index.html store.get/set` -> `window.SANTAP_STORAGE_HEALTH.read/isLocked` (**EXTRACTED**, pembacaan terkontrol dan penulisan diblokir pada kerusakan).
- `santap-v6.js read/save` -> `SANTAP_STORAGE_HEALTH.read/isLocked` (**EXTRACTED**, jurnal P1 sampai P7 mengikuti pengaman yang sama).
- `santap-backup.js` -> `SANTAP_STORAGE_HEALTH.isLocked` (**EXTRACTED**, tombol salinan darurat hanya saat ada kerusakan). Impor normal memvalidasi cadangan terenkripsi dan dapat mengganti data hanya lewat persetujuan pengguna; tidak menjalankan pemulihan otomatis.
- `sw.js` -> `santap-storage-health.js` (**EXTRACTED**, shell cache). `santap-laporan.js` masih membaca record lokal dengan aturan fail-closed yang sudah ada dan tidak diubah.
- **Gaps:** tipe objek root diperiksa, validasi nested komprehensif belum ditambahkan. Pengujian HTTPS nyata, kondisi browser dua tab, dan validasi klinis belum dilakukan. Peta ini bukan graph lengkap seluruh aplikasi.
