# SANTAP v6.0-beta4 | TEST_REPORT | 2026-12-09

**Project ID:** SANTAP. **Baseline:** v6.0-beta3 ZIP SHA-256 `f3605735d842a60faa12b3c37c7724d24362c47d86eab3df888e07406fc63093`. Kandidat yang diuji: source beta4 dalam batch ini, data sintetis. Bukti ada dalam `tests/`.

| ID | Metode / lingkungan | Kriteria dan hasil aktual | Status | Bukti |
|---|---|---|---|---|
| TAB-01..10 | Playwright Chromium headless pada `about:blank`; localStorage mock; event storage sintetis | 10/10: theme dikecualikan, perubahan data mengunci, simpan/impor ditolak, kontrol dinamis terkunci | **PASS 10/10** | `tests/BETA4_TAB_RESULTS.json`; screenshot `BETA4_TAB_WARNING_390.png` |
| CRYPT/RESTORE/VALID/BACKUP | Node 22 WebCrypto AES-256-GCM / PBKDF2 real + VM storage sintetis | enkripsi/dekripsi, kata sandi salah, tamper, schema, rollback | **PASS 15/15** | `tests/BETA4_BACKUP_RESULTS.json` |
| UI/REG | Playwright Chromium headless dengan adapter enkripsi palsu khusus UI | ekspor/impor UI, 7 bab, penjagaan IDDSI, tanpa overflow 390/1440 px | **PASS 19/19** | `tests/BETA4_BROWSER_RESULTS.json` |
| SW | Node VM, Cache API/fetch stub | 6 aset, cache lama dihapus, API tidak dicache, fallback offline | **PASS 4/4** | `tests/BETA4_SW_RESULTS.json` |
| SYNTAX | Node `--check` + ekstraksi skrip inline; PHP `php -l` | tidak ada error parse | **PASS** | output eksekusi batch ini |
| LOCAL-ORIGIN | Playwright Chromium `goto(http://127.0.0.1:port/index.html)` | browser menolak akses: `ERR_BLOCKED_BY_ADMINISTRATOR` | **BLOCKED** | hasil tool aktual; `tests/TEST_LOCAL_ORIGIN_BETA4.py` tersedia untuk staging lokal yang diizinkan |
| CLINICAL | ahli gizi/tenaga kompeten disfagia | validasi formula, menu, IDDSI, konten belum tersedia | **BLOCKED** | belum ada berita acara |
| UAT | pengasuh/lansia pada HP nyata | belum dieksekusi | **NOT_RUN** | perlu sesi UAT nyata |
| PHP-SEC | uji endpoint opsional di hosting berizin | tidak aktif/tidak diuji; autentikasi produksi belum diselesaikan | **BLOCKED** | risiko historis masih terbuka |

**Total skenario berstatus PASS:** 48/48 di empat kelompok uji teknis yang terisolasi. Ini bukan bukti seluruh fitur diuji atau aplikasi aman untuk pelayanan. Uji tab memakai event `storage` buatan; uji live origin tetap terblokir. Tidak ada data pasien, API berbayar, atau deployment produksi yang digunakan.

**RED:** pada baseline beta3 pengujian TAB-01 dan TAB-03 membuktikan ketiadaan pengaman, eksekusi baseline berhenti saat kontrol baru tidak ada. **GREEN:** setelah patch, TAB-01..10 seluruhnya lulus. Kriteria tidak dilonggarkan.
