# SANTAP PROJECT_STATE | v6.0-beta4 | 2026-12-09

- **Project ID**: SANTAP. **Baseline sumber**: `santap-github-v6.0-beta3.zip`, SHA-256 `f3605735d842a60faa12b3c37c7724d24362c47d86eab3df888e07406fc63093`. Versi website yang sudah terpasang: UNKNOWN. Framework: POLKESRAYA AI ENGINEERING Chat Edition v2.1-alpha1.
- **Batch**: STANDARD, penguatan pengamanan pencatatan/pemulihan lintas tab pada browser yang sama. Scope hanya file JS terkait, HTML peringatan, PWA cache, dokumentasi dan tes. **Non-goals**: perubahan formula gizi/IDDSI, pengaturan pasien, server AI, login/cloud, fitur PLP/tendik, atau deployment.
- **Desain baseline**: Buku Rawat + Teman Harian, palet dan tipografi existing. Atribusi Deddy Eko Heryanto serta Yetti Wira Citerawati SY dipertahankan. Tidak ada role PLP/tendik sebagai pengguna.

## Acceptance criteria & bukti baru

| ID | Kriteria | Status |
|---|---|---|
| AC01 | Data kesehatan yang berubah dari tab lain menampilkan peringatan dan menonaktifkan perubahan di tab tertinggal sambil mempertahankan kemampuan menyalin teks; preferensi tema tidak memicu peringatan | PASS TAB-01..04, 09 pada Chromium sintetis |
| AC02 | Fungsi simpan utama dan `applyRestore` menolak aksi saat tab tertinggal | PASS TAB-05..06 pada Chromium sintetis |
| AC03 | Komponen dinamis yang muncul setelah lock tetap dinonaktifkan, tombol reload tersedia | PASS TAB-07..08, TAB-10 pada Chromium sintetis |
| AC04 | Cadangan terenkripsi, fitur lama dan aturan IDDSI tetap bekerja | PASS BACKUP 15/15, BROWSER 19/19, tanpa validasi klinis |
| AC05 | Cache mencakup JS baru, tidak menyimpan endpoint API, cache shell lama dibuang | PASS SW 4/4 simulasi VM |
| AC06 | Uji dua tab pada origin sama dan PWA offline hosting HTTPS nyata | BLOCKED, browser sandbox menolak localhost |
| AC07 | Paket ZIP, CRC, sha256 manifest dan path safety | Pemeriksaan pascapaket; bukti eksternal di checkpoint |

## Perubahan

- `santap-tab-guard.js` baru: storage event + freeze edit + MutationObserver dan tombol reload.
- `index.html`: pesan perubahan tab, pengecekan sebelum simpan/hapus, versi, panduan.
- `santap-v6.js`: guard penulisan saat tab stale.
- `santap-backup.js`: guard impor saat tab stale; kompatibilitas `.santap` v1 dipertahankan.
- `sw.js`: cache shell v6-beta4 berisi satu JS baru.
- `README.md`, `CHANGELOG.md`, `CODE_MAP.md`, `TEST_REPORT.md`, `tests/` dan manifest.

## Risiko, keputusan, rollback

- Browser events bersifat best-effort, **bukan lock atomik**; masih mungkin terjadi kondisi balapan perubahan serentak. Hindari pengeditan data satu pasien pada dua tab sekaligus.
- Data asli dalam `localStorage` masih plaintext. Cadangan `.santap` terenkripsi. Jangan gunakan perangkat bersama; tanpa pengesahan privasi dan klinis jangan gunakan pasien nyata.
- PWA HTTPS, penilaian ahli gizi/disfagia, keamanan opsional PHP, pengujian lansia/pengasuh, serta approval rilis tetap BLOCKED/NOT_RUN.
- **Rollback**: unggah kembali aset `santap-github-v6.0-beta3.zip` pada staging yang sama setelah backup, pastikan pembaruan cache. Data browser tidak otomatis dihapus. Beta3 dapat membaca format cadangan v1 dari beta4, tetapi tidak mempunyai pengaman lintas tab.
- **Release:** CANDIDATE / BETA, tidak STABLE, produksi belum diubah.
- **Next step:** validasi teknis di staging HTTPS pada dua tab dan dua perangkat, uji skenario koneksi terputus, lalu review klinis dan UAT pengasuh.

**Profil**: P07, P01, P02, P03, P05, P06. Graph coverage source terfokus, tidak menyatakan pengujian menyeluruh atau audit independen.
