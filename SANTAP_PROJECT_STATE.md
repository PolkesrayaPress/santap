# SANTAP PROJECT_STATE | v6.0-beta5.1 | 2026-12-09

- **Project ID:** SANTAP. **Klasifikasi:** QUICK (UI footer saja), framework POLKESRAYA AI ENGINEERING v2.1-alpha1.
- **Baseline:** `santap-github-v6.0-beta5.zip`, SHA-256 `139a3ec0e17c9b4f0b3421b0dd964bf835428a118bafaf1519999c4246d2341b` (tool evidence). Website dilaporkan pengguna telah berjalan, versi deployment tidak diverifikasi.
- **Tujuan dan otorisasi:** hilangkan underline di semua link footer, beri ikon kecil di depan, ubah warna pada hover. Default ikon berupa chevron kecil untuk 17 tautan daftar; ikon/logo SANTAP lama dipertahankan pada tautan beranda.
- **Non-goals:** perubahan modul gizi, IDDSI, role/akses, data, desain dasar, halaman selain footer, API, deployment, publikasi, dan pembuatan fitur PLP/tendik pengguna.
- **Design baseline:** Buku Rawat + Teman Harian; palet dan tipografi asli. Atribusi Deddy Eko Heryanto, S.T. dan Yetti Wira Citerawati SY, S.Pd., S.Gz., M.Pd. berikut jabatan keduanya tetap utuh.

## Acceptance criteria

| AC | Kriteria | Status dan bukti |
|---|---|---|
| AC-F01 | Semua 18 tautan footer tanpa underline, dengan 17 ikon chevron + ikon merek existing | **PASS**, FTR-02, FTR-04, FTR-05 |
| AC-F02 | Hover dan fokus keyboard mengubah teks dan ikon ke mint, fokus terlihat, reduced-motion dihormati | **PASS**, FTR-06..08, FTR-11..12 |
| AC-F03 | Semua URL/teks/atribusi preserved, tanpa overflow 360/390/768/1440, dark mode utuh | **PASS**, FTR-01,03,09,10, STATIC-DIFF |
| AC-F04 | Cache PWA diperbarui, kode domain tidak berubah, ZIP integritas diverifikasi | **STATIC**, cek perbandingan source dan syntax; SHA/CRC ZIP pada bagian rilis di bawah |

## Perubahan aktual

- `index.html`: CSS terlokalisasi footer (hapus underline, `::before` ikon 16px, warna mint saat hover/fokus, target sentuh, reduced-motion); nomor versi dan riwayat versi. Seluruh `href` footer dan atribusi tetap.
- `sw.js`: kunci cache dari `santap-shell-v6-beta5` menjadi `santap-shell-v6-beta5-1` agar stylesheet inline pada HTML diperbarui.
- `santap-backup.js`: hanya metadata `appVersion` berubah menjadi `6.0-beta5.1`; format data/kriptografi tidak berubah.
- `CHANGELOG.md`, `README.md`, `TEST_REPORT.md`, `SANTAP_PROJECT_STATE.md`, `BUILD_MANIFEST.json` dan fixture uji footer pada `tests/`.
- **Tidak berubah:** kalkulator `santap-v6.js`, laporan `santap-laporan.js`, guard tab, IDDSI, endpoint PHP, ikon, manifest web, sistem desain dan semua 105 link di luar footer.

## Evidence, batas dan rilis

- **PASS:** 33/33 pengujian footer pada browser Chromium terisolasi (tanpa menjalankan JS aplikasi), sintaks JS/PHP, CRC dan manifest setelah paket akhir.
- **STATIC:** Perbandingan source, link, metadata cache.
- **NOT_RUN:** full-app browser regresi dengan data pengasuh, PWA offline pada HTTPS dan pengujian produksi.
- **BLOCKED:** validasi klinis dan UAT pengasuh; tidak berubah akibat patch visual.
- **Status:** **CANDIDATE / BETA**, belum STABLE; perubahan produksi memerlukan otorisasi tersendiri.
- **Instalasi staging:** Backup catatan sesuai panduan dan simpan ZIP beta5. Unggah aset statis `santap/` ke staging HTTPS, termasuk `index.html` dan `sw.js`. Muat ulang aplikasi setelah service worker berhasil memperbarui cache; jangan hapus data situs hanya demi memperbarui CSS.
- **Rollback:** pulihkan seluruh aset statis beta5 beserta `sw.js`, lalu reload setelah pembaruan cache. Tidak ada migrasi data. Metadata berkas cadangan tetap kompatibel karena format `.santap` tidak berubah.
- **Profil aktif:** P07 source checkpoint; P03/P05 patch minimum; P02 uji fokus; P06 audit rendering responsif/warna. P01 hanya dependency map ringkas (`index.html` ↔ `sw.js` → cached HTML); tidak mengklaim graf menyeluruh.
- **Checkpoint selanjutnya:** user memeriksa footer pada URL staging yang telah disetujui dan perangkat nyata. Kebutuhan klinis beta5 tetap tertunda.

## Verifikasi akhir paket

- Paket: `santap-github-v6.0-beta5.1.zip`. Hash SHA-256 ZIP distribusi dicatat dalam checkpoint eksternal setelah paket final selesai; berkas di dalam ZIP tidak menyimpan hash dirinya sendiri.
