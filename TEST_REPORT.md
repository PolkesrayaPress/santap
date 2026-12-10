# SANTAP v6.0-beta5.5 | Laporan Pengujian | 2026-12-10

**Status:** CANDIDATE/BETA, belum STABLE. Scope FIX-03 data lokal rusak. Semua input pengujian sintetis.

**Baseline immutable:** `santap-github-v6.0-beta5.4.zip`, SHA-256 `6ef112090fba4a9da0cba64e971a0fe89122d62b6f685c932a91f6e596dc4544`.
**Kandidat:** v6.0-beta5.5, bukti per file diperiksa melalui `BUILD_MANIFEST.json`. Node.js 22.16.0, Python Playwright + Chromium lokal, PHP CLI. Pengujian Chromium memakai `about:blank` dan `localStorage` sintetis. Tidak ada data pasien nyata.

## Kriteria penerimaan

| AC | Kriteria | Hasil |
|---|---|---|
| AC-01 | JSON tidak valid/tipe root catatan salah menampilkan peringatan tanpa menghapus byte asli | PASS, FIX03-UNIT dan UI |
| AC-02 | Tidak ada penulisan/penghapusan data otomatis pada status rusak | PASS, FIX03-UNIT dan UI |
| AC-03 | Semua modul penyimpanan utama memakai satu pemeriksaan integritas | PASS, FIX03-UNIT dan inspeksi source |
| AC-04 | Jika tersedia WebCrypto, dapat membuat salinan darurat terenkripsi, terpisah dari cadangan normal | PASS, uji WebCrypto Node; UI HTTPS nyata NOT_RUN |
| AC-05 | Hanya cadangan sah dapat dipulihkan, dengan persetujuan; tidak ada pemulihan otomatis | PASS, uji backend crypto/transaction dan kode UI; konfirmasi pengguna saat runtime nyata NOT_RUN |
| AC-06 | Perhitungan gizi, alur label, jurnal, laporan, PWA dan format backup normal tidak mengalami regresi terdeteksi | PASS pada cakupan test terfokus; HTTPS/PWA penuh NOT_RUN |
| AC-07 | README, panduan UAT, changelog, checkpoint, manifest serta ZIP valid | PASS setelah pemeriksaan paket final |

## Bukti tes aktual (kandidat v6.0-beta5.5)

| ID | Metode/berkas | Kriteria | Aktual | Status |
|---|---|---|---|---|
| RED-03 | Node baseline v6.0-beta5.4, `TEST_FIX03_BASELINE.cjs`, `FIX03_RED.log` | Data rusak tidak boleh ditimpa | **FAIL yang disengaja**: beta5.4 mengembalikan `true` untuk penulisan ke jurnal rusak | RED |
| UNIT-03 | `node tests/TEST_FIX03_UNIT.cjs`, `FIX03_UNIT.log` | Lock, fallback, tipe, enkripsi, restore | 25/25 | PASS |
| UI-03 | `python tests/TEST_FIX03_BROWSER.py`, `FIX03_BROWSER_RESULTS.json` | Banner, blok edit, rollback, sehat/rusak | 17/17 | PASS |
| REG-NUTRI | `node tests/TEST_FIX02_UNIT.cjs index.html`, `FIX03_REG_NUTRI.log` | Rumus Nutri-Level lama tetap berfungsi | 15/15 | PASS |
| REG-LABEL | `python tests/TEST_FIX03_NUTRI_BROWSER.py`, `FIX03_REG_NUTRI_UI.json` | UI laktosa/label tidak berubah | 8/8 | PASS |
| REG-INTEGRITY | `python tests/TEST_FIX03_DATA_REGRESSION.py`, `FIX03_REG_OLD_INTEGRITY.json` | Kasus penyimpanan versi sebelumnya | 16/16 | PASS |
| REG-CRYPTO | `node tests/TEST_BACKUP_BETA5.cjs`, `FIX03_REG_BACKUP.log` | Backup standar dan rollback tetap berfungsi | 15/15 | PASS |
| REG-REPORT | `node tests/TEST_BETA5_2_NEW.cjs`, `FIX03_REG_REPORT.log` | Rincian harian tanpa mutasi data | 8/8 | PASS |
| REG-PWA | `node tests/TEST_FIX03_SW.cjs`, `FIX03_SW_RESULTS.json` | Cache shell baru dan pengecualian PHP/API | 5/5 | PASS |
| LINT | `node --check` untuk JS runtime dan inline; `php -l` untuk PHP opsional | Tidak ada sintaks invalid | Tidak ada error | PASS |
| PACKAGE | `zipfile.testzip`, path/symlink, hashes, manifest | Tidak ada CRC/path/hash mismatch | Cocok | PASS |

**Total uji fungsional dan regresi terfokus = 109/109 PASS.** Ini bukan 109 pengujian klinis atau penetrasi keamanan. `TEST_SW_BETA5_2.cjs` lama memang mengharapkan nama cache lama dan tidak dipakai sebagai kriteria versi baru; versi `TEST_FIX03_SW.cjs` menggunakan kriteria yang sama dengan *cache version* dan daftar asset v6.0-beta5.5.

## Gate yang belum terpenuhi

- **NOT_RUN:** uji PWA offline/restore antarperangkat pada HTTPS staging nyata; navigasi langsung ke file/localhost diblokir lingkungan browser pengujian.
- **NOT_RUN:** simulasi bersamaan beberapa tab pada origin nyata, pengujian screen reader dan seluruh kombinasi perangkat/lansia.
- **NOT_RUN:** validasi semantik semua isi JSON bersarang dan tes data besar/korup dengan riwayat produksi yang beragam.
- **BLOCKED:** pengesahan ahli atas IDDSI, Nutri-Level, populasi formula antropometri, dan uji pengguna nyata.
- **HIGH TERBUKA:** endpoint PHP opsional belum punya autentikasi untuk penggunaan publik; jangan unggah endpoint ini ke hosting publik.

## Catatan keamanan

- Salinan darurat memakai PBKDF2-SHA256 250.000 iterasi dan AES-256-GCM, file `.santap-darurat`, tidak untuk diimpor otomatis. Password tidak disimpan; catatan aktif dalam `localStorage` **tidak terenkripsi**.
- Format cadangan `.santap` normal tidak berubah. Pemulihan normal hanya setelah pengguna memberi persetujuan mengganti keseluruhan catatan. Aplikasi tidak memperbaiki JSON rusak secara otomatis.
- Tes unit enkripsi menggunakan Node WebCrypto terpisah. Browser Chromium pada `about:blank` tidak menyediakan konteks aman untuk WebCrypto. Ini tercatat sebagai pembatasan, bukan PASS pada HTTPS nyata.

## Keputusan

**CANDIDATE/BETA.** Tidak ada klaim STABLE, penerapan produksi, audit independen, atau validasi klinis. Persetujuan pemilik tetap dibutuhkan sebelum deployment. Lakukan pengujian staging, UAT, dan validasi domain untuk mengejar release gate selanjutnya.
