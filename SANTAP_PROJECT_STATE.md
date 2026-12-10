# SANTAP_PROJECT_STATE | v6.0-beta5.4 | 2026-12-10

- **Project ID:** SANTAP. Framework: POLKESRAYA AI ENGINEERING Chat Edition v2.1-alpha1.
- **Klasifikasi:** STANDARD. Batch: FIX-02 Nutri-Level dan README berbasis pola dokumentasi SARING.
- **Baseline immutable:** `santap-github-v6.0-beta5.3.zip`, SHA-256 `4a441c9b78614eb69310f0559d1d40df18cb18a8d24a3f0691c385372d71d522`.
- **Target:** `6.0-beta5.4` candidate. Tidak ada klaim versi yang terpasang pada hosting pengguna.
- **AC:** 01 gula selain laktosa, 02 tidak menghitung saat belum valid, 03 reset per produk, 04 status BTP pemanis tidak pasti, 05 README lengkap, 06 tidak ada regresi modul lama.
- **Scope file:** `index.html`, metadata `sw.js` dan `santap-backup.js`, `README.md`, `CHANGELOG.md`, `CODE_MAP.md`, test baru, report, state, manifest. Non-scope: IDDSI, antropometri, laporan, auth PHP, migrasi data, tema/palet, footer, atribusi pengembang, role pengguna PLP/tendik.
- **Sumber domain:** PerBPOM 10/2026 Lampiran V tentang gula selain laktosa, persyaratan pemanis, pengecualian lemak susu plain. Rujukan dicantumkan README. Penilaian oleh ahli yang berwenang belum dilakukan.
- **Bukti teknis:** RED baseline 8 kegagalan terarah; Node FIX02 15/15; Chromium FIX02 UI 8/8; regresi FIX01 16/16; SW simulasi 1/1; lint JS/PHP PASS; diff file terfokus. Lihat `TEST_REPORT.md` dan `tests/FIX02_*`.
- **SARING README:** diminta sebagai model dokumentasi, tetapi file README asli SARING tidak tersedia dalam berkas yang dapat diinspeksi. README ini menggunakan format 18 bagian komprehensif, bukan salinan persis.
- **Status:** CANDIDATE/BETA. Uji domain klinis, PWA HTTPS nyata, dan UAT pengasuh NOT_RUN/BLOCKED. F-04 endpoint publik, F-07 localStorage korup dan isu klinis lain tetap terbuka.
- **Paket:** GitHub ZIP seluruh kode. Untuk hosting publik GitHub Pages gunakan hanya aset statis runtime, bukan folder tests maupun PHP opsional.
- **Rollback:** arsip beta5.3, simpan cadangan terenkripsi terlebih dahulu. Jangan menghapus `localStorage` untuk refresh. Format cadangan `.santap` tidak diubah.
- **Next:** FIX-03 perlindungan data lokal korup, audit endpoint jika hendak diaktifkan, uji HTTPS/PWA nyata dan validasi ahli sebelum STABLE.
- **Applied profiles:** P07 baseline/checkpoint, P01 perubahan dependensi terfokus, P02 RED/GREEN/regresi, P03 perubahan minimal, P05 berhenti setelah bukti, P06 peninjauan teks UI label; tidak ada klaim audit independen.
