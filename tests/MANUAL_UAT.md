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
