# SANTAP v6.0-beta5.4 | TEST REPORT

- **Tanggal:** 10 Desember 2026
- **Project ID:** SANTAP
- **Batch:** FIX-02 Nutri-Level dan penyusunan ulang README
- **Baseline:** `santap-github-v6.0-beta5.3.zip`, SHA-256 `4a441c9b78614eb69310f0559d1d40df18cb18a8d24a3f0691c385372d71d522`
- **Lingkungan:** sandbox lokal Node.js v22, Chromium Playwright dengan `localStorage` sintetis, pemeriksaan PHP CLI. Tidak melakukan deployment.
- **Status kandidat:** CANDIDATE / BETA, tidak dinyatakan STABLE.

## Acceptance criteria

- **AC-01:** Nilai gula Nutri-Level harus mengecualikan laktosa yang jumlahnya diverifikasi, tanpa estimasi otomatis.
- **AC-02:** Jika status/jumlah laktosa tidak diketahui atau tidak valid, jangan tampilkan huruf Nutri-Level.
- **AC-03:** Status laktosa kembali tidak diketahui saat data produk baru diisi melalui AI atau setelah penyimpanan.
- **AC-04:** Untuk hasil teoretis A/B tanpa komposisi atau status BTP pemanis cukup, jangan menampilkan huruf definitif.
- **AC-05:** README menjelaskan fitur sebenarnya, prosedur instalasi, keselamatan, penyimpanan, pengujian, rollback dan atribusi.
- **AC-06:** Fungsi sebelumnya, desain, footer, API dan format cadangan tidak berubah di luar scope.

## Bukti uji saat ini

| ID | Metode | Kriteria | Hasil aktual | Status |
|---|---|---|---|---|
| RED-01 | Node.js VM, 15 fixture pada baseline beta5.3 | Test baru dapat mendeteksi perilaku lama | 7 PASS, 8 FAIL sesuai kegagalan yang hendak diperbaiki | EVIDENCE RED |
| FIX02-U | Node.js VM, `TEST_FIX02_UNIT.cjs`, data sintetis | Seluruh 15 fixture Nutri-Level lulus | 15/15 PASS | PASS |
| FIX02-UI | Chromium Playwright terisolasi, `TEST_FIX02_BROWSER.py` | 8 skenario input, reset, AI, dan error | 8/8 PASS | PASS |
| FIX02-REG | Chromium Playwright terisolasi, regresi FIX01 dari baseline | Perilaku lama tetap benar pada kandidat | 16/16 PASS | PASS |
| FIX02-SW | Simulasi service worker Node VM | Nama cache beta5.4 dan aset wajib tersedia | 1/1 PASS | PASS |
| LINT-JS | `node --check` pada skrip eksternal dan 2 skrip inline nonkosong | Tidak ada kesalahan sintaks | Semua diperiksa lulus | PASS |
| LINT-PHP | `php -l` pada dua endpoint PHP opsional | Tidak ada kesalahan sintaks | 2/2 PASS | PASS |
| STATIC-DIFF | SHA-256 sumber baseline vs kandidat | Tidak ada perubahan pada domain v6, laporan, guard, dan endpoint | Seluruh file tersebut byte-identical | STATIC |
| DOC-01 | Pemeriksaan struktur Markdown/rujukan sumber | README memuat 18 bagian dan tautan dokumen internal | Struktur tersedia, format SARING asli tidak tersedia | STATIC |
| PWA-HTTPS | Instalasi dan penggunaan offline di domain HTTPS nyata | Offline nyata berjalan | Belum dijalankan | NOT_RUN |
| CLINICAL-01 | Tinjauan ahli gizi dan kompetensi disfagia | Substansi tervalidasi | Belum ada persetujuan ahli | BLOCKED |
| PUBLIC-01 | Pengujian pengasuh nyata dan otorisasi publikasi | UAT dan persetujuan rilis | Belum ada | BLOCKED |

**Total skenario fungsional baru dan regresi yang dijalankan: 40/40 PASS** (15+8+16+1). Kegagalan baseline RED merupakan bukti pengujian sebelum perbaikan dan tidak dihitung sebagai kegagalan kandidat.

## Batasan dan risiko tersisa

- Hasil Nutri-Level adalah **estimasi edukasi**, bukan verifikasi regulasi BPOM secara menyeluruh. Status bebas laktosa, jumlah laktosa dan pemanis masih berasal dari input pengguna, sehingga kesalahan informasi tetap mungkin terjadi.
- Antropometri dan standar IDDSI membutuhkan penilaian ahli pada populasi sasaran. Tidak ada pengujian dengan pasien.
- Endpoint `server-opsional/api/` masih tanpa autentikasi. Jangan diaktifkan untuk publik.
- `localStorage` dapat mengalami kerusakan JSON atau hilang jika data browser dihapus. FIX-03 belum dikerjakan.
- Tidak ada klaim pengujian riil pada hosting HTTPS, PWA offline, atau perangkat pengasuh.

## Pemeriksaan perubahan

Perubahan kode: `index.html`, `sw.js`, dan metadata versi `santap-backup.js`. Dokumentasi: `README.md`, `CHANGELOG.md`, `CODE_MAP.md`, laporan dan checkpoint. Ditambahkan 3 skrip uji terfokus dan 3 berkas hasil. Modul `santap-v6.js`, `santap-laporan.js`, `santap-tab-guard.js`, dua endpoint PHP, `icon.svg`, dan `manifest.webmanifest` tidak berubah.

Tidak ada perubahan database, data klinis, akses pengguna atau deployment. Semua test browser menggunakan input sintetis. Bukti ini hanya berlaku untuk kandidat dan hash yang tercantum dalam manifest paket akhir.
