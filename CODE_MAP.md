# SANTAP v6.0-beta5 | Peta kode terfokus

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
