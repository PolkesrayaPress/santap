# SANTAP v6.0-beta5.2 | TEST_REPORT | 2026-12-10

- **project_id:** SANTAP; framework POLKESRAYA AI ENGINEERING v2.1-alpha1.
- **Baseline:** santap-github-v6.0-beta5.1.zip, SHA-256 `4ac00bf7609a5bb03e80c38c46578c9691618f68166a7d14e670b9f24b057cda`.
- **Kandidat:** v6.0-beta5.2. Pengujian memakai data sintetis, bukan pasien. Kode pihak ketiga dari internet tidak dijalankan.
- **DoD:** ikon footer semantik + link terjaga; rincian laporan per tanggal benar dan read-only; source klinis tidak berubah; ZIP terverifikasi.

| ID / cakupan | Metode aktual, lingkungan | Kriteria dan hasil | Status | Bukti |
|---|---|---|---|---|
| FTR2-01..13 (28 kasus) | DOM BeautifulSoup dan Playwright Chromium, footer HTML/CSS saja pada 360,390,768,1440 px | 18 link sama; 17 SVG berbeda dan dekoratif; warna, hover, fokus, kontras token, reduced-motion, no overflow | **PASS 28/28** | `tests/BETA5_2_FOOTER_RESULTS.json`, gambar footer 390/1440 px |
| DAY-01..08 | Node 22, JS VM, storage sintetis read-only | Pengelompokan harian, batas tanggal, jumlah entri, larangan asumsi angka nol, tidak mengubah penyimpanan | **PASS 8/8** | `tests/BETA5_2_REPORT_UNIT_RESULTS.json`, RED historis terpisah tidak dikemas |
| RUI-01..10 | Playwright Chromium, UI laporan dengan JS laporan saja, storage simulasi, jaringan ditolak | Preview rincian, data tidak membentuk HTML aktif, pergantian periode, data rusak, print CSS, tanpa overflow | **PASS 10/10** | `tests/BETA5_2_REPORT_UI_RESULTS.json` |
| REP-01..13 | Node 22, regresi fungsi laporan baseline | Fungsi laporan lama tetap sesuai dan fail-closed | **PASS 13/13** | `tests/BETA5_2_REGRESSION_UNIT.json` |
| BUI/REG5 (18 kasus) | Playwright Chromium, UI aplikasi secara terisolasi, storage sintetis | Laporan lama, pencetakan, dan pembatasan input cairan/makanan IDDSI | **PASS 18/18** | `tests/BETA5_2_REGRESSION_BROWSER.json` |
| CRYPT/RESTORE/VALID/BACKUP (15 kasus) | Node WebCrypto asli pada data sintetis | Enkripsi/dekripsi dan penolakan input buruk, rollback transaksi impor | **PASS 15/15** | `tests/BETA5_2_BACKUP_RESULTS.json` |
| SW52-01..05 | Node JS VM, Cache API simulasi | Cache versi beta5.2, shell laporan, pengecualian endpoint PHP, fallback navigasi offline | **PASS 5/5** | `tests/BETA5_2_SW_RESULTS.json` |
| STATIC-CONTRACT | Pembandingan source baseline vs kandidat | Semua 18 link footer/105 link luar footer, nama pengembang, modul v6, tab guard, endpoint PHP utuh | **STATIC VERIFIED** | Build review `verify.py` di lingkungan pembuatan (tidak bergantung deploy) |
| SYNTAX | Node --check pada modul/test/inline JS, PHP -l pada tiga PHP opsional | Tidak ada galat sintaks | **PASS** | pemeriksaan saat batch |
| ZIP | Reopen ZipFile, CRC, manifest hash, relative path, kode sumber aktual | Diperiksa setelah paket diproduksi | **lihat checkpoint akhir** | `BUILD_MANIFEST.json` dan berkas ZIP final |
| HTTPS-PWA | Browser aktual pada hosting HTTPS pengguna | Tidak dijalankan pada versi ini | **NOT_RUN** | perlu UAT situs uji |
| CLINICAL-UAT | Peninjauan pakar disfagia dan pengujian pengasuh nyata | Bukti belum tersedia | **BLOCKED** | release gate tetap tertutup |

**Total pengujian terfokus yang dieksekusi: 97/97 PASS**, tersebar pada lingkungan sesuai tabel. Ini bukan pernyataan bahwa semua perilaku aplikasi sudah diuji, dan bukan validasi klinis. Pengujian footer tidak menjalankan JavaScript sumber. Pengujian regresi browser menggunakan data sintetis dan pemblokiran jaringan. Pengujian WebCrypto dilakukan di Node, bukan pada hosting produksi.

## Riwayat RED/GREEN dan cakupan

Uji DAY-01 sampai DAY-05 awalnya gagal di baseline beta5.1 karena rincian harian belum tersedia. Setelah patch, DAY-01 sampai DAY-08 lulus. Kriteria tidak diubah. Cakupan perubahan utama: `index.html`, `santap-laporan.js`, cache/version, dan dokumen. Tidak ada pembaruan model medis, sumber gizi, akses, data pasien, maupun penerapan produksi.

## Keputusan rilis

**CANDIDATE / BETA, bukan STABLE.** Belum ada uji pengguna, persetujuan klinis, uji PWA HTTPS sungguhan, atau deployment berizin.
