# SANTAP v6.0-beta4 | Peta dependensi dan dampak terfokus

**Basis:** `santap-github-v6.0-beta3.zip`, SHA-256 `f3605735d842a60faa12b3c37c7724d24362c47d86eab3df888e07406fc63093`.

Cakupan runtime: `index.html`, `santap-tab-guard.js` (baru), `santap-v6.js`, `santap-backup.js`, `sw.js`. `manifest.webmanifest` dan kedua PHP opsional tidak berubah. Tidak ada server yang diaktifkan. Hubungan di bawah berasal dari inspeksi source, bukan bukti eksekusi di HTTPS nyata.

| Dari | Menuju | Lokasi/keterangan | Bukti |
|---|---|---|---|
| `index.html` | `santap-tab-guard.js` | `<script src=... defer>` pada akhir HTML | EXTRACTED |
| `index.html` | `santap-v6.js`, `santap-backup.js` | `<script src=... defer>` pada akhir HTML | EXTRACTED |
| `index.html` | `sw.js` | `navigator.serviceWorker.register` | EXTRACTED, HTTPS runtime BLOCKED |
| `santap-tab-guard.js` | `window.storage`, kontrol `main` | listeners + MutationObserver, warning, disable | EXTRACTED, browser sintetis PASS |
| `santap-v6.js` | `SANTAP_TAB_GUARD.isLocked()` | `save()` mencegah penulisan saat terkunci | EXTRACTED |
| `index.html` inline | `SANTAP_TAB_GUARD.isLocked()` | `store.set()`, hapus data | EXTRACTED |
| `santap-backup.js` | `SANTAP_TAB_GUARD.isLocked()` | `applyRestore()` menolak impor dari tab tertinggal | EXTRACTED |
| `sw.js` | enam aset shell | `SHELL`, cache `santap-shell-v6-beta4` | EXTRACTED, VM PASS |

**Dampak:** ketika tab lain pada origin sama mengubah kunci data SANTAP, tab tertinggal menjadi read-only sampai reload. Tidak berdampak pada mode tema, formula klinis, rencana IDDSI, atau operasi server AI opsional. Potensi perlombaan penulisan tetap ada sebelum event tersampaikan. Bukan transaksi atomik.

**Profil:** P07 (resume baseline), P01 (peta perubahan), P02 (tes lintas tab), P03/P05 (patch minimum), P06 (peringatan mengikuti palet), P04 tidak diperlukan karena tidak ada keputusan arsitektur baru.
