# SANTAP_PROJECT_STATE | v6.0-beta5.2 | 2026-12-10

- **project_id:** SANTAP; **classification:** STANDARD; **framework:** POLKESRAYA AI ENGINEERING Chat Edition v2.1-alpha1.
- **Baseline:** ZIP `santap-github-v6.0-beta5.1.zip`, SHA-256 `4ac00bf7609a5bb03e80c38c46578c9691618f68166a7d14e670b9f24b057cda`. Versi terpasang pada situs pengguna belum diperiksa; pernyataan bahwa situs berjalan adalah **USER_REPORTED**.
- **Scope disetujui:** koreksi footer ke ikon yang bermakna dan berbeda per tautan, tanpa garis bawah dan perubahan warna hover/fokus; melanjutkan pengembangan terbatas melalui rincian harian pada laporan kontrol.
- **Non-goals:** ubah stack, API, penghitungan klinis, role PLP/tendik, data storage/schema, desain palet, URL, footer credit, deployment, konten IDDSI, AI eksternal, akun pasien.
- **Desain:** Buku Rawat + Teman Harian; palet teal/butter/mint; dua atribusi pengembang tidak berubah.

## Acceptance criteria dan bukti

| AC | Kriteria | Status |
|---|---|---|
| AC-F01 | 17 footer menu memakai ikon SVG semantik berbeda dan aksesibel | **PASS**, FTR2-02..05 |
| AC-F02 | Semua 18 href/teks footer serta 105 link luar footer dipertahankan, tidak bergaris bawah | **PASS**, FTR2-01,08 dan static check |
| AC-F03 | Hover/fokus mint, fokus keyboard terlihat, reduced motion serta mobile/desktop tidak overflow | **PASS**, FTR2-09..13 |
| AC-R01 | Laporan kontrol menampilkan tanggal yang benar-benar dicatat, tidak menciptakan nol dan menggabungkan entri hari sama | **PASS**, DAY-01..07, RUI-01..02 |
| AC-R02 | Laporan tidak menulis data; data korup gagal tertutup; pencetakan tetap seperti sebelumnya | **PASS**, DAY-08, RUI-03..08, REP-01..13 |
| AC-C01 | Pengaman klinis, API, data model, izin, identitas pengembang dan PWA shell tetap | **STATIC + PASS terbatas**, regresi BUI/REG5, SW dan diff |
| AC-P01 | ZIP kandidat, manifest hash, CRC, dokumentasi, rollback tersedia | Lihat verifikasi akhir paket |

## Perubahan aktual

- `index.html`: SVG inline `aria-hidden` 17 jenis sesuai link; style lokal footer; versi dan riwayat; penjelasan rincian laporan. Semua link/atribusi mempertahankan teks dan href.
- `santap-laporan.js`: baris rincian tanggal dari entri makan, minum, berat timbang dan perawatan mulut yang sudah tercatat. Tidak ada perhitungan diet/diagnosis baru atau mutasi localStorage.
- `sw.js`: hanya key cache menjadi `santap-shell-v6-beta5-2`.
- `santap-backup.js`: hanya `appVersion` metadata menjadi `6.0-beta5.2`.
- Dokumen `README.md`, `CHANGELOG.md`, `CODE_MAP.md`, `tests/MANUAL_UAT.md`, `TEST_REPORT.md`, `SANTAP_PROJECT_STATE.md`, `BUILD_MANIFEST.json`; test fixture baru di `tests/`.
- **Tidak berubah:** `santap-v6.js`, `santap-tab-guard.js`, ikon utama, manifest PWA, PHP opsional, formula, akses, dan warna desain utama.

## Evidence dan risiko

- **EVIDENCE:** 97/97 tes teknis terfokus lulus, synthetic; rincian `TEST_REPORT.md`. JavaScript dan PHP sintaks lulus; perbandingan fitur lama dan footer berbasis source.
- **NOT_RUN:** PWA offline pada HTTPS nyata, uji di hosting pengguna, uji cetak printer ponsel nyata.
- **BLOCKED:** validasi klinis independen, uji kegunaan pengasuh, keputusan rilis publik. Tidak ada klaim siap dipakai pada pasien.
- **Risiko residual:** data tetap pada localStorage tidak terenkripsi. Ringkasan laporan bisa mengandung informasi pribadi. AI PHP opsional belum siap untuk website publik.
- **Profil relevan:** P07 checkpoint; P01 graph dampak terbatas `index.html → santap-laporan.js → storage` dan `sw.js → static shell`; P02 test RED/GREEN; P03 perubahan minimum; P06 audit footer; P05 stop saat bukti cukup.

## Instalasi uji dan rollback

1. Buat cadangan terenkripsi jika terdapat catatan yang perlu disimpan, dan simpan ZIP beta5.1 sebagai cadangan. Gunakan data sintetis pada pengujian.
2. Di GitHub Pages/staging HTTPS, unggah **hanya aset statis** dari folder `santap/`: `index.html`, empat modul JS, `sw.js`, `icon.svg`, `manifest.webmanifest`, dan `.nojekyll`. Jangan publikasi `server-opsional`, tes, atau laporan internal.
3. Reload setelah service worker memperbarui cache. Jangan menghapus localStorage hanya untuk menyegarkan desain.
4. Jika perlu rollback, ganti semua aset statis dengan v6.0-beta5.1, tunggu service worker memperbarui cache, dan periksa data yang dipertahankan. Tidak ada migrasi schema, format backup `.santap` tetap v1.

**Keputusan:** kandidat BETA saja, belum STABLE; deployment tidak dilakukan. Selanjutnya lakukan UAT HTTPS pada perangkat sebenarnya dan telaah klinis sebelum publikasi pasien.
