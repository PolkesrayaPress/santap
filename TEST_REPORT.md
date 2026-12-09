# SANTAP v6.0-beta5.1 | TEST_REPORT | 2026-12-09

- **project_id:** `SANTAP`.
- **Baseline aktual:** `santap-github-v6.0-beta5.zip`, SHA-256 `139a3ec0e17c9b4f0b3421b0dd964bf835428a118bafaf1519999c4246d2341b`.
- **Kandidat:** v6.0-beta5.1. Seluruh data pengujian menggunakan fixture statis tanpa data pasien.
- **Target uji:** tautan footer tanpa garis bawah, ikon sebelum daftar tautan, hover dan fokus berubah warna, desain dan tautan lama aman.

| ID uji | Lingkungan dan metode | Kriteria / hasil aktual | Status / bukti |
|---|---|---|---|
| FTR-01..03 | BeautifulSoup, perbandingan DOM baseline terhadap kandidat | **18** tautan footer dengan teks/href identik, terdiri atas **17** tautan daftar dan satu tautan logo; teks atribusi sama selain versi | **PASS 3/3**, `tests/BETA5_1_FOOTER_RESULTS.json` |
| FTR-04..10, masing-masing 360, 390, 768 dan 1440 px | Playwright Chromium headless (CSS + footer HTML terisolasi; JS sumber **tidak dieksekusi**) | Seluruh tautan tanpa underline; pseudo-element `::before` 16 px dengan mask ikon; warna normal `rgb(254,249,199)` dan hover/fokus `rgb(159,236,218)`; outline fokus; tanpa overflow; warna tetap kontras saat mode gelap | **PASS 28/28**, `tests/BETA5_1_FOOTER_RESULTS.json`; screenshot fixture 390/1440 px |
| FTR-11..12 | Playwright reduced-motion + perhitungan sRGB kontras | Animasi nonaktif saat reduced-motion; kontras teks butter/teal-900 **11,43:1** dan mint/teal-900 **9,04:1** | **PASS 2/2**, `tests/BETA5_1_FOOTER_RESULTS.json` |
| STATIC-DIFF | Pemeriksaan SHA/perbandingan berkas | **105** tautan non-footer utuh; seluruh kode modul lama, IDDSI, UI P1-P7, endpoint PHP, ikon, manifest, token desain tidak berubah. Perubahan logic JavaScript hanya penanda versi backup. Cache PWA berversi baru | **STATIC**, perbandingan sumber |
| SYNTAX-JS | Node 22 `--check`, 5 berkas JS; inline script diperiksa parse | Tidak ada kesalahan sintaks pada 7 pemeriksaan | **PASS**, hasil perintah di lingkungan pengujian |
| SYNTAX-PHP | PHP `-l`, 3 berkas opsional | Tidak ada kesalahan sintaks | **PASS**, hasil perintah di lingkungan pengujian |
| ZIP-INTEGRITY | Python `zipfile.testzip`, path, entri manifest, SHA-256 | Diperiksa setelah pengemasan | Status pada checkpoint versi final |
| FULL-APP-BROWSER | Pengujian interaksi aplikasi lengkap, penyimpanan, AI, PWA pada hosting HTTPS | Tidak dilakukan untuk patch footer ini | **NOT_RUN** |
| CLINICAL-UAT | Validasi klinis, uji pengasuh pada perangkat nyata | Tidak tersedia | **BLOCKED** |

**Jumlah uji browser/fixture terfokus:** **33/33 PASS**. Satu kegagalan awal pada FTR-10 disebabkan pembacaan saat transisi CSS hover belum berakhir. Alat uji diperbaiki untuk menunggu 250 ms setelah pointer keluar, melebihi transisi 180 ms. Kriteria warna tidak diubah, kemudian hasil uji FTR-10 menjadi PASS.

**Batas evidence:** Screenshots adalah render komponen footer terisolasi, bukan tangkapan website produksi. Pengecekan sintaks bukan pembuktian fungsi atau keamanan klinis. Rilis tetap **CANDIDATE / BETA**, tidak ada deployment pada batch ini.
