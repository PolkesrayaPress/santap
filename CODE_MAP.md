# SANTAP | Peta kode perubahan terfokus sampai v6.0-beta5.10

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


## Delta FIX-05 / v6.0-beta5.6 (source terfokus)

- `index.html` -> kalkulasi `localToday()` pada runtime -> `days7`, judul ringkasan, dan tanggal bawaan jurnal. Event `visibilitychange`, `focus`, `pageshow` memanggil `revalidateDay` hanya jika tanggal lokal berubah (EXTRACTED: fungsi utama). Jalur ini **tidak menulis** localStorage.
- `index.html` -> event `santap:day-changed` -> `santap-v6.js` (**EXTRACTED**: event listener) untuk menggeser default `drinkDate`, `weightDate`, `vitkDate`, `planDate` bila belum diganti manual; re-render ringkasan minum/perawatan mulut/refleksi/panel hari ini.
- `santap-laporan.js` -> localStorage `pulih_rx`, `pulih_meals`, lainnya (read-only): header rencana kini menyebut status **pada saat laporan dibuat**, tidak membuat snapshot historis resep yang belum tersedia. Data dan format laporan lainnya dipertahankan.
- `sw.js` -> cache key beta5.6 (EXTRACTED); daftar aset unchanged. `santap-backup.js` serta PHP opsional tidak disentuh.
- Tidak membuat graph seluruh runtime. Endpoint PHP autentikasi tetap HIGH jika diaktifkan; HTTPS, klinis, dan perilaku banyak tab nyata tetap belum diuji.

## Delta v6.0-beta5.7 | SANTAP Observasi (P01 scoped map, source-derived)

- `index.html` -> `santap-observasi.js` (EXTRACTED: script tag dan kontrol ID).
- `santap-observasi.js` -> `pulih_swallowObservations` (EXTRACTED: write/read dengan guard) dan `SANTAP_STORAGE_HEALTH`, `SANTAP_TAB_GUARD` (EXTRACTED: pemeriksaan kunci sebelum tulis). `santap-tab-guard.js` mendaftarkan kunci baru sebagai event `storage` yang mengunci tab tertinggal.
- `santap-storage-health.js` -> `pulih_swallowObservations` (EXTRACTED: validasi saat aplikasi dibuka), `santap-backup.js` -> kategori yang sama (EXTRACTED: validate/export/import), `santap-laporan.js` -> kategori yang sama (EXTRACTED: laporan read-only).
- `index.html` -> penghapusan menyeluruh (EXTRACTED: wipeKeys mencakup kategori baru); `sw.js` -> shell `santap-observasi.js` (EXTRACTED: cache aset, bukan data kesehatan).
- Jalur dinamis/hosting, service worker nyata, akses pasien lintas perangkat: **UNKNOWN/NOT_RUN**. Peta ini bukan graph exhaustive. Kontrak lain diperiksa dengan diff statis dan uji terfokus; verifikasi klinis tidak dapat disimpulkan dari lint.


## Delta v6.0-beta5.8 | koreksi pengamatan (scope terfokus)

- `index.html` -> tombol `obsCancel` dan label versi -> `santap-observasi.js` (EXTRACTED: elemen DOM + script defer, tidak ada perubahan navigasi/footer atau token CSS).
- `santap-observasi.js` -> `beginEdit(index)` -> form pengamatan existing, `add()` -> `save(localStorage,next)` -> kunci `pulih_swallowObservations`; `remove()` -> `window.confirm` -> `save()`. Koreksi dan hapus hanya memodifikasi data setelah commit sukses.
- `santap-laporan.js` -> `pulih_swallowObservations` (READ, EXTRACTED sebelumnya), memakai entri terkoreksi ketika laporan diminta ulang. Tidak menambahkan antarmuka, role, atau API.
- `santap-backup.js` -> `readCurrent()` -> kategori yang sama; perubahan hanya metadata `appVersion`. Format, kunci, KDF dan enkripsi tidak berubah.
- `sw.js` -> `santap-observasi.js` dalam cache shell, versi cache baru.
- Area tidak diperiksa: runtime hosting asli, lintas tab origin nyata, efek cetak pada perangkat, audit seluruh graph dependencies. Ini hanya peta ketergantungan langsung, bukan graph lengkap.


## Delta v6.0-beta5.9 | pagination pengamatan (peta terbatas, bersumber dari source)

- `index.html` -> elemen `#obsHistory` dan `santap-observasi.js` (EXTRACTED: kontrol DOM dan script tag; baris riwayat versi ditambahkan). Footer, navigasi, CSS, dan semua URL tidak berubah.
- `santap-observasi.js` -> `orderedRows()` -> penyusunan `{entry,index}` berdasarkan tanggal dan indeks asli; `render()` -> tampilan halaman 30 baris, pagination dan status teks. Event delegated `history.click` memilih tombol halaman atau `data-obs-edit`/`data-obs-delete` yang tetap mengarah pada indeks asli.
- `santap-observasi.js` -> `save(localStorage,next)` memakai `SANTAP_STORAGE_HEALTH` dan `SANTAP_TAB_GUARD` (EXTRACTED: jalur mutasi lama tidak dilonggarkan). Perpindahan halaman tidak memanggil penyimpanan. `santap-laporan.js` dan `santap-backup.js` tetap membaca semua entri, bukan hanya halaman terlihat.
- `sw.js` -> cache shell versi beta5.9; aset sama, tidak ada cache API. `santap-backup.js` hanya mengubah metadata versi.
- **Gaps:** peta ini hanya mencakup jalur pagination, bukan graph runtime menyeluruh. Pengujian HTTPS nyata, service worker pada hosting, perangkat seluler fisik dan clinical UAT belum dilakukan.

## Delta v6.0-beta5.10 | Pencarian/filter riwayat (peta manual terfokus)

- `index.html` -> `#obsFilterText`, `#obsFilterEvent`, `#obsFilterReported`, `#obsFilterClear`, `#obsFilterStatus` (EXTRACTED: kontrol input lokal yang berada tepat sebelum `#obsHistory` dan terhubung ke modul lama).
- `santap-observasi.js` -> `filteredRows()` (EXTRACTED: baca array `rows` in-memory yang sebelumnya berasal dari `pulih_swallowObservations`, pencarian terhadap tanggal/label waktu/jenis kejadian/catatan dan status pelaporan; hasil dipaging `PAGE_SIZE=30`); **tidak ada operasi tulis pada pencarian**.
- `santap-observasi.js` -> `beginEdit/remove` (EXTRACTED: aksi hasil filter memakai `index` asal yang dibawa `orderedRows`); `add()` tetap menulis hanya setelah `save(localStorage,next)` sukses; bila hasil koreksi tidak cocok filter, status memberi instruksi.
- `santap-observasi.js` -> `dataError/render` (EXTRACTED: data JSON tidak terbaca memicu peringatan, bukan hasil kosong palsu), `SANTAP_STORAGE_HEALTH` dan `SANTAP_TAB_GUARD` tetap mengunci mutasi.
- `santap-backup.js` -> `pulih_swallowObservations` dan `santap-laporan.js` -> kategori yang sama (kontrak pembacaan **byte-identical** dengan beta5.9 selain metadata `appVersion`); pencarian tidak memengaruhi backup/laporan.
- `sw.js` -> cache key `santap-shell-v6-beta5-10` (EXTRACTED), daftar aset tetap. Tidak ada penyimpanan baru, peran baru, endpoint atau transfer catatan.
- **Gaps:** hubungan dinamis tak dibuktikan secara menyeluruh; pengujian HTTPS pada server pengguna, PWA offline fisik, keberhasilan UAT pengasuh dan validasi domain tetap NOT_RUN/BLOCKED. Hanya peta file/edge terdampak, bukan graph komprehensif.
