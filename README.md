# SANTAP

**Sajian Aman, Nutrisi Tepat, Asuhan Pascastroke**

Pendamping pelaksanaan rencana gizi penyintas stroke di rumah, untuk pengasuh dan ahli gizi.

Dikembangkan oleh:
- Deddy Eko Heryanto, S.T. (Pranata Komputer Ahli Muda)
- Yetti Wira Citerawati SY, S.Pd., S.Gz., M.Pd. (PLP Ahli Muda)

Poltekkes Kemenkes Palangka Raya

## Fitur

| Alat | Fungsi |
|---|---|
| Rencana diet | Menyimpan level tekstur dan cairan IDDSI, batas natrium, pantangan, dan menu dari tenaga kesehatan |
| Cek label (NutriBestie v4) | Natrium terhadap batas pasien, pantangan, alergen, BTP, Nutri-Level minuman |
| Tanya NutriBestie | Tanya jawab seputar label pangan dengan aturan keselamatan NutriBestie |
| Catatan makan | Sisa makan per waktu makan, grafik 7 hari, tanda asupan turun |
| Ukur tanpa berdiri | Estimasi tinggi dan berat badan (AntroGizi) dengan status verifikasi formula |
| Ringkasan | Satu halaman untuk dibawa saat kontrol ke ahli gizi |

## Cara kerja AI (mengikuti pola KINERJA AI)

Aplikasi ini **tidak membutuhkan server dan tidak menyimpan kunci API**.

1. Aplikasi membuat prompt baca label atau prompt tanya jawab berisi aturan NutriBestie.
2. Pengguna menyalin prompt ke ChatGPT, Gemini, atau Claude miliknya sendiri, beserta foto label.
3. Jawaban AI berupa JSON ditempel kembali ke aplikasi.
4. Aplikasi memeriksa JSON, mengisi formulir, dan mewajibkan pengguna mencocokkan isian dengan kemasan.
5. Semua perhitungan gizi, Nutri-Level, alergen, dan BTP dikerjakan mesin aturan di peramban, bukan oleh AI.

Data pengguna tersimpan hanya di peramban perangkat masing-masing (localStorage). Tidak ada basis data.

## Memasang di GitHub Pages

1. Buat repositori baru di GitHub, misalnya `santap`. Boleh publik.
2. Unggah `index.html`, `.nojekyll`, dan `README.md` ke cabang `main` (Add file > Upload files).
   Folder `server-opsional` tidak perlu diunggah. Jika ikut terunggah, file PHP di dalamnya tidak dijalankan GitHub dan tidak berisi kunci.
3. Buka Settings > Pages. Pada Source pilih **Deploy from a branch**, cabang `main`, folder `/ (root)`, lalu Save.
4. Tunggu 1 sampai 3 menit. Situs aktif di `https://NAMA-AKUN.github.io/santap/`.
5. Opsional: pakai domain sendiri lewat Settings > Pages > Custom domain, lalu buat data DNS CNAME ke `NAMA-AKUN.github.io` di pengelola domain. Centang Enforce HTTPS.

## Jangan pernah

- Mengunggah `config.php` atau kunci API apa pun ke GitHub. Repositori publik dapat dibaca siapa saja.
- Menambahkan data pasien ke repositori.

## Server opsional (baca foto dan tanya jawab otomatis)

Folder `server-opsional/api` berisi penghubung PHP untuk hosting cPanel (OpenRouter, Gemini, OpenAI, Anthropic). Jika `index.html` dipasang bersama folder `api` di hosting PHP, tombol otomatis muncul dengan sendirinya. Di GitHub Pages tombol itu tersembunyi dan aplikasi memakai mode AI sendiri. Lihat `server-opsional/BACA-SAYA-SERVER.txt`.

## Sistem desain

Palet, token warna, tipografi, kontras, dan aturan komponen ada di [`design-system/MASTER.md`](design-system/MASTER.md). Palet berasal dari skema Visme #50 "Lively Yet Soothing".

## Penafian

SANTAP adalah alat bantu pengasuh. Hasilnya bukan diagnosis, terapi, atau pengganti penilaian tenaga kesehatan. Untuk tanda stroke mendadak, segera ke IGD atau hubungi 119.
