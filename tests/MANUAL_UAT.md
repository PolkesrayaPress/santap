# SANTAP Manual UAT | beta

Use synthetic data, staged HTTPS, separate test device, no API credentials in GitHub.

1. Buka pada ponsel 360px, tablet 768px, desktop 1440px. Periksa menu tujuh bab, fokus keyboard, label, kontras tema terang/gelap, navigasi bawah.
2. Buka Harian tanpa rencana oral: tombol catat minum harus menolak. Input 0, -1, 2001, tanggal masa depan harus ditolak.
3. Pada Tekstur, coba simpan tanpa penetap, tanggal atau status izin makan lewat mulut: harus ditolak. NPO tidak boleh membuka menu oral. Setelah mengisi hanya level makanan, catatan minum harus ditolak; setelah mengisi hanya level cairan, menu baru harus ditolak.
4. Buat rencana sintetis lengkap dengan daftar menu; pilih hanya menu dari daftar tersebut. Ganti level makanan atau menu rencana; catatan menu yang lama harus tetap ada tetapi diberi label riwayat, tidak aktif.
5. Catat minum, timbang langsung, checklist perawatan mulut, sisa makan, vitamin K opsional, refleksi, jadwal kontrol. Muat ulang, pastikan data bertahan sesuai aturan lokal.
6. Unduh .ics, buka di kalender pilihan. Periksa tanggal dan ketiadaan data pribadi.
7. Uji install PWA HTTPS: buka sekali online, tutup jaringan, buka kembali di browser/ikon, pastikan hanya fitur lokal tersedia, API tidak dicache.
8. Uji tombol hapus dua kali: seluruh kunci `pulih_*` yang digunakan untuk data SANTAP hilang, termasuk antropometri, tampilan kembali kosong, tanpa kehilangan atribut pengembang. Jangan uji dengan data nyata.
9. Lakukan review domain dengan ahli gizi dan tenaga kompeten disfagia. Catat nama reviewer (disimpan internal), sumber rujukan, tanggal, status dan keputusan.
10. Buka dua tab SANTAP di origin sama dengan data sintetis. Edit catatan pada tab A, pastikan tab B menjadi read-only dengan peringatan dan tombol muat ulang; periksa bahwa perubahan tema tidak memicu penguncian. Ulangi ketika tab A memulihkan berkas cadangan. Tidak boleh ada data lama yang diam-diam menimpa catatan baru.
11. Jika apa pun gagal, jangan gunakan data nyata atau rilis publik; kembalikan versi v5.4 dan catat bukti masalah.

## Manual UAT tambahan beta5.2 (belum dijalankan pada perangkat nyata)

1. Pada ponsel 360/390 px dan desktop, periksa footer: setiap tautan mempunyai ikon sesuai fungsi, tidak ada garis bawah, URL dan teks lama tidak berubah. Coba hover mouse, tab keyboard, dan kedua tema.
2. Buka Ringkasan > Laporan kontrol; pilih 7/14/30 hari. Dengan data sintetis buat entri pada beberapa tanggal, biarkan satu tanggal kosong, lalu pastikan hanya tanggal dengan catatan yang ditampilkan pada rincian.
3. Tambahkan dua entri minum sintetis pada tanggal yang sama, pastikan subtotal berdasarkan entri, bukan target kebutuhan cairan.
4. Simpan catatan berat timbang langsung, verifikasi bahwa hasil tidak dicampur dengan estimasi antropometri.
5. Cetak laporan di ponsel yang mendukung browser printing; pastikan laporan yang ditampilkan sama dengan pratinjau, tanpa kartu cadangan.
6. Setelah memperbarui aset pada HTTPS uji, muat ulang tanpa menghapus `localStorage`; verifikasi data yang sebelumnya tersimpan tidak hilang. Uji PWA offline nyata masih menjadi pekerjaan terpisah.
7. Jangan gunakan data pasien nyata sampai review klinis dan tata kelola data disahkan.

## Tambahan beta5.3: pengujian integritas data pada browser staging (data sintetis)

1. Impor JSON label produk A dengan natrium 430 mg, gula 5 g, energi 200 kkal.
2. Impor label produk B dengan natrium, gula, dan energi `null`. Pastikan semuanya kosong, termasuk komposisi dan alergen produk A. Verifikasi kembali terhadap kemasan.
3. Setelah memilih produk B, pastikan angka pada ringkasan tidak menyatakan angka lama sebagai angka B.
4. Dalam lingkungan uji berizin, simulasikan penyimpanan penuh atau terblokir. Rencana diet, catatan makan, dan produk tidak boleh dinyatakan tersimpan. Isi formulir tetap ada agar dapat dicoba lagi.
5. Uji menghapus data ketika penyimpanan diblokir. Record lama harus tetap ada dan aplikasi menampilkan peringatan.
6. Uji penyimpanan kembali ketika hambatan diatasi. Data baru harus tersimpan tanpa menambah entri duplikat.
7. Lakukan uji manual untuk pembaruan cache offline pada HTTPS dan cetak nyata secara terpisah (belum dilakukan pada paket ini). Jangan menghapus localStorage untuk sekadar refresh.


## UAT FIX-03 (v6.0-beta5.5) pada HTTPS staging, data sintetis

1. Buat cadangan terenkripsi `.santap` berisi jurnal sintetis. Uji impor pada perangkat uji yang terpisah.
2. Pada browser khusus pengujian, suntikkan JSON rusak ke `pulih_meals` melalui DevTools. **Jangan lakukan langkah ini pada perangkat berisi data nyata.** Muat ulang.
3. Pastikan muncul peringatan yang dapat dibaca, kategori `meals` disebut, jurnal tidak dapat disimpan/diubah, dan `pulih_meals` mentah tidak berubah.
4. Pada Ringkasan, buat salinan darurat `.santap-darurat` dengan kata sandi minimal 12 karakter. Pastikan berkas terenkripsi dan gagal dibuka sebagai cadangan `.santap` normal.
5. Impor cadangan `.santap` normal yang tervalidasi. Pastikan aplikasi meminta persetujuan penggantian seluruh catatan, data lama tidak berubah saat pembatalan, dan reload diperlukan setelah impor.
6. Muat ulang setelah pemulihan, lalu uji jurnal, Nutri-Level, laporan kontrol, dark/light, navigasi footer, mode offline, dan keterbacaan layar 360, 390, 768, serta 1440 piksel.
7. Jika tidak tersedia cadangan normal, berhenti dan minta bantuan pengelola. Jangan menghapus data browser.

Catat hasil aktual, perangkat, browser, versi, tanggal dan screenshot yang diambil sendiri. Jangan menandai PASS tanpa menjalankannya.


## UAT FIX-05 / beta5.6 (staging, data sintetis)

1. Atur perangkat uji mendekati pergantian hari lokal. Biarkan SANTAP terbuka, lalu setelah lewat tengah malam kembali ke tab. Tanggal bawaan jurnal makan dan minum harus menjadi tanggal baru; ringkasan dan grafik tujuh hari diperbarui.
2. Sebelum tengah malam, pilih tanggal terdahulu secara manual pada jurnal makan atau timbang. Setelah tengah malam, tanggal yang dipilih harus tetap sama. Periksa tanggal sebelum menyimpan.
3. Buat rencana diet sintetis pada tanggal A dan catatan makan pada tanggal B. Ubah rencana pada tanggal C. Cetak laporan 14 hari: rencana yang tampil harus diberi label **rencana pada saat laporan dibuat**, bukan rencana historis yang berlaku pada B.
4. Tutup layar, refresh, buka ringkasan dan laporan 7/14/30 hari. Periksa tidak ada catatan berubah tanpa penekanan Simpan. Tidak boleh ada duplikat akibat pergantian hari.
5. Uji PWA di HTTPS dengan aplikasi terpasang dan offline, terutama setelah pemutakhiran cache. Catat OS, browser, tanggal, screenshot aktual dan hasil. Jangan menghapus data browser hanya untuk refresh.


## v6.0-beta5.7: pengamatan makan dan menelan (belum dieksekusi pada perangkat pasien)

1. Di staging HTTPS dengan data sintetis, buka **Catatan makan**. Biarkan tanggal tetap hari ini, pilih "Saat makan/minum" dan "Batuk atau berdeham", isi catatan tanpa nama pasien. Pastikan berhasil disimpan lalu tetap muncul setelah reload.
2. Coba tanggal masa depan, kategori belum dipilih, dan teks di atas 280 karakter. Pastikan ditolak tanpa mengubah data lama.
3. Cetak Laporan Kontrol 7 hari. Pastikan tanggal dan kejadian muncul, tidak ada skor diagnosis. Cek tombol salin dan PDF pada perangkat nyata.
4. Buat cadangan terenkripsi, lalu impor pada profil/browser uji lain. Pastikan catatan ikut pulih. Sebelum impor cadangan beta5.6, perhatikan bahwa seluruh kategori data baru yang tidak ada dalam cadangan lama ikut diganti/hilang setelah konfirmasi.
5. Buka dua tab; uji perubahan data, lalu pastikan tab tertinggal tidak bisa menyimpan pengamatan baru.
6. Uji PWA pada HTTPS asli termasuk offline setelah cache terpasang, tanpa menghapus localStorage.
7. Uji Android/iOS, mode terang/gelap, keyboard, pembaca layar dan pengasuh nyata. **Belum lulus otomatis**, butuh bukti dan reviewer.
8. Keselamatan: Jangan meminta pengguna mencoba kejadian tersedak sungguhan. Uji seluruh skenario hanya dengan data sintetis.

## S510 | Panduan UAT tambahan untuk riwayat (belum dieksekusi di hosting)

Gunakan data sintetis pada staging HTTPS. Buat beberapa pengamatan tanggal berbeda dan jenis berbeda, lalu: cari kata kunci huruf besar/kecil; pilih jenis kejadian; pilih status sudah ditandai/belum ditandai; kombinasikan; pindah ke hasil lebih lama; ubah catatan yang ditemukan; pastikan jumlah dan posisi berubah bila tidak lagi cocok; pilih Hapus filter; buat laporan dan cek seluruh catatan masih tercakup; ekspor cadangan lalu pulihkan ke profil browser uji terpisah; coba offline sesudah cache PWA terpasang. Pastikan dua mode warna dan keyboard dapat digunakan pada ponsel. Uji ini NOT_RUN pada website pengguna, tidak memakai data pasien.
