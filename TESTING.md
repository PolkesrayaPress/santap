# Hasil pengujian SANTAP v6.0

Tanggal uji: 29 November 2026. Alat: Playwright dengan Google Chrome, server lokal. Skrip: `pengembangan/tests/run.mjs`.

**Ringkasan: 212 dari 212 uji otomatis lulus (versi 6.10.0).**

Lingkungan yang diuji: HP 390 x 844 (tema terang), desktop 1280 x 860 (tema gelap mengikuti sistem dan gerak dikurangi), mode luring setelah service worker terpasang.

Uji tambahan di luar skrip: pembaruan di server langsung tampil saat halaman dibuka ulang dengan internet, dan tanpa internet versi tersimpan tetap terbuka (diuji dengan mengubah index.html di server lokal). Selain itu, masukan.php diuji dengan server PHP lokal: GET menjawab 405, kiriman sah tersimpan satu baris, nilai di luar 1 sampai 5 dan karakter kendali dibuang, peran tidak dikenal ditolak. label.php dengan penyedia mock mengembalikan data versi 2 (santap-label-2) lengkap dengan status bacaan. Server opsional juga dijalankan dengan PHP 8 bawaan dan penyedia `mock`. Hasil: permintaan GET dijawab 405 (deteksi server berjalan), POST tanpa kode akses dijawab 401, POST dengan kode benar dijawab 200, dan dari peramban kotak "Baca foto otomatis" serta "Tanya otomatis" muncul dan berfungsi setelah kode diisi di halaman Data saya.

| Modul | Uji | Hasil |
|---|---|---|
| Pembuka | Pertama kali dibuka: halaman pembuka tampil | Lulus |
| Pembuka | Setelah memilih, langsung ke Hari ini dan tercatat sudah dilihat | Lulus |
| Pembuka | Pembukaan berikutnya dari alamat utama tetap menampilkan pembuka | Lulus |
| Pembuka | Dibuka dari alamat #kelas: pembuka tetap tampil dan tombol kedua mengantar ke Kelas | Lulus |
| Pembuka | Tombol Lanjut ke halaman terakhir membuka Kelas | Lulus |
| Audit-1 | Mulyasari L LILA 28 = 65,63 kg | Lulus |
| Audit-1 | Gibson tidak boleh dipakai sebagai angka utama | Lulus |
| Audit-1 | IMT tanpa celah (25,05 dan 30) | Lulus |
| Audit-1 | Formula belum diverifikasi tersembunyi tanpa mode peneliti | Lulus |
| Audit-1 | Angka utama BB = Mulyasari, bukan rata-rata | Lulus |
| Audit-1 | Ketidakpastian SEE tampil | Lulus |
| Audit-1 | Mode peneliti: Gibson hanya pembanding | Lulus |
| Audit-1 | Formula TB belum diverifikasi: tidak ada angka utama, IMT tidak dihitung | Lulus |
| Audit-1 | IMT dihitung dari formula yang boleh dipakai | Lulus |
| Audit-1 | LILA dalam mm ditolak dengan pesan | Lulus |
| P1 | Simpan BB perkiraan ke catatan berat ditandai perkiraan | Lulus |
| Audit-2 | Status awal: level dimatikan | Lulus |
| Audit-2 | Tanpa penetap dan tanggal: tidak tersimpan sebagai "dicatat" | Lulus |
| Audit-2 | Pesan galat tampil | Lulus |
| Audit-2 | Tanggal masa depan ditolak | Lulus |
| Audit-2 | Rencana dicatat dengan penetap dan tanggal | Lulus |
| Audit-2 | Kalimat obat mengikuti dokter atau apoteker | Lulus |
| Audit-2 | Target minum di luar batas ditolak | Lulus |
| Audit-2 | Hari ini menandai "perlu konfirmasi" | Lulus |
| P1 | Minum: tambah 3, batal 1 = 2 gelas | Lulus |
| P1 | Hari ini menampilkan target dari Bab 2 | Lulus |
| P1 | Catat sisa makan pagi dari Hari ini | Lulus |
| P1 | Ubah (batal) sisa makan | Lulus |
| P1 | Perawatan mulut pagi tercatat | Lulus |
| P1 | Berat di luar batas ditolak | Lulus |
| P1 | Perubahan berat hanya dari timbang (minus 1 kg, perkiraan diabaikan) | Lulus |
| P1 | Grafik berat tampil dengan dua jenis titik | Lulus |
| P1 | Perawatan mulut siang dari Bab 5 | Lulus |
| P5 | Jadwal tanpa tanggal ditolak | Lulus |
| P5 | Jadwal kontrol tersimpan dengan pertanyaan | Lulus |
| P5 | File kalender .ics valid | Lulus |
| P5 | Ringkasan memuat rencana, minum, mulut, berat, kontrol | Lulus |
| P5 | Ringkasan tanpa em-dash | Lulus |
| P5 | Hari ini menampilkan kontrol berikutnya | Lulus |
| P3 | Vitamin K tersembunyi tanpa warfarin | Lulus |
| P3 | Vitamin K muncul bila warfarin dicentang | Lulus |
| P3 | Porsi tersimpan, nilai di luar batas ditolak | Lulus |
| P3 | Tidak ada saran dosis | Lulus |
| P6 | Persetujuan wajib nama ahli gizi | Lulus |
| P6 | Ide masuk daftar disetujui dengan nama dan tanggal | Lulus |
| P6 | Ide beda level tidak bisa disetujui | Lulus |
| P6 | Rencana mingguan hanya dari menu disetujui | Lulus |
| P6 | Pilihan rencana tersimpan | Lulus |
| P6 | Tidak ada angka gizi di ide hidangan | Lulus |
| Bab4 | Pantangan pasien terdeteksi | Lulus |
| Bab4 | Persen batas natrium dihitung | Lulus |
| Bab4 | Alergen gluten dan susu terdeteksi | Lulus |
| Bab4 | JSON AI: angka negatif dibuang, simpan terkunci sampai dicocokkan | Lulus |
| Bab4 | Setelah dicocokkan, simpan aktif | Lulus |
| Bab4-NB | Prompt baca label versi 2 memuat empat status dan semua bagian | Lulus |
| Bab4-NB | JSON v2 (Roma Malkist): energi, karbohidrat, natrium terisi | Lulus |
| Bab4-NB | Vitamin dan %AKG tampil di tabel gizi lengkap | Lulus |
| Bab4-NB | Bagian yang tidak ada di foto tidak dianggap gagal membaca | Lulus |
| Bab4-NB | Pesan hasil baca terlihat walau tanpa server | Lulus |
| Bab4-NB | Tanpa komposisi: NOVA belum bisa dinilai | Lulus |
| Bab4-NB | Gula dan pemanis: tiga kelompok dipisahkan | Lulus |
| Bab4-NB | Alergen: mengandung dan dapat mengandung dibedakan | Lulus |
| Bab4-NB | NOVA: penanda formulasi industri terdeteksi | Lulus |
| Bab4-NB | Klaim "Rendah gula" diuji per 100 g: 25 g melebihi batas 5 g | Lulus |
| Bab4-NB | Klaim "Tanpa penambahan gula" bertentangan dengan gula di komposisi | Lulus |
| Bab4-NB | Klaim "Bebas lemak": 2 g/100 g melebihi batas 0,5 g | Lulus |
| Bab4-NB | Klaim sumber vitamin/mineral dan perbandingan tidak dipaksakan | Lulus |
| Bab4-NB | Ringkasan "Yang paling perlu diperhatikan" tampil | Lulus |
| Bab4-NB | JSON lama (pulih-label-1) dengan pernyataan gabungan tetap dipisah | Lulus |
| P7 | Setiap materi kelas berisi minimal 10 soal | Lulus |
| P7 | Kuis 8 dari 10 benar menandai materi selesai | Lulus |
| P7 | Umpan balik tetap tampil setelah dirender ulang | Lulus |
| P7 | Kuis 7 dari 10 benar tidak menandai selesai, kunci jawaban ditampilkan | Lulus |
| P4 | Cek diri memberi saran tanpa skor | Lulus |
| P4 | Jawaban cek diri tidak disimpan | Lulus |
| Bab7 | Kata darurat langsung diarahkan ke IGD tanpa AI | Lulus |
| Bab7 | Salin untuk AI saya memuat aturan NutriBestie dan pertanyaan | Lulus |
| Bab7 | Tanpa server, kotak tanya otomatis tersembunyi | Lulus |
| Audit-4 | Cadangan berisi data, tanpa kode akses | Lulus |
| Audit-4 | File cadangan tidak valid ditolak | Lulus |
| Audit-4 | Hapus perlu dua kali tekan | Lulus |
| Audit-4 | Hapus semua data berhasil | Lulus |
| Audit-4 | Pulihkan cadangan mengembalikan data | Lulus |
| Audit-4 | Tidak ada permintaan ke host luar (termasuk Google Fonts) | Lulus |
| Audit-2 | NPO mematikan pilihan level | Lulus |
| Audit-2 | NPO: Hari ini menyembunyikan minum dan tombol makan | Lulus |
| Audit-2 | NPO: perawatan mulut tetap ada | Lulus |
| Audit-2 | NPO: menu dimatikan | Lulus |
| Audit-2 | Kembali ke lewat mulut tersimpan | Lulus |
| Layout | Tab bab tampil di halaman bab | Lulus |
| Layout | Tab bab tersembunyi di halaman informasi | Lulus |
| Panduan | Panduan memuat daftar isi, 17 bagian, dan istilah | Lulus |
| Layout | Tautan ke subbagian membuka halaman induknya | Lulus |
| Layout | Tautan Cek diri membuka Bab 6 | Lulus |
| Layout | HP 390: tidak ada geser ke samping | Lulus |
| Layout | Tombol Darurat menampilkan SeGeRa Ke RS | Lulus |
| Layout | HP 390: semua halaman tanpa geser ke samping | Lulus |
| Aksesibilitas | Semua tombol yang terlihat setinggi minimal 44 px | Lulus |
| Aksesibilitas | Semua isian punya label | Lulus |
| P2 | Service worker aktif dan cache terisi | Lulus |
| P2 | Saat luring halaman pembuka tetap tampil | Lulus |
| P2 | Aplikasi terbuka saat luring | Lulus |
| P2 | Penanda Luring tampil | Lulus |
| P2 | Huruf tetap termuat saat luring | Lulus |
| P2 | Mencatat tetap bisa saat luring | Lulus |
| P2 | Manifest lengkap (nama, ikon 192 dan 512, standalone) | Lulus |
| Layout | Desktop: tab bawah tersembunyi | Lulus |
| Tema | Mode gelap: tujuh kartu bab berwarna dan teksnya terbaca | Lulus |
| Tema | Mode gelap mengikuti sistem | Lulus |
| Tema | Gerak dikurangi: animasi dimatikan | Lulus |
| Layout | Desktop: tab bab di kanan seperti buku | Lulus |
| Lompat | Bab 5 punya tombol Lompat ke tiap bagian (Vitamin K tersembunyi bila tidak dipakai) | Lulus |
| Lompat | Ketuk tombol menggulir ke bagian itu dan memindahkan fokus | Lulus |
| Lompat | Tombol Ke atas muncul setelah menggulir jauh | Lulus |
| Lompat | Ke atas kembali ke judul halaman | Lulus |
| Lompat | Kontrol dan Data saya juga punya Lompat ke | Lulus |
| Lompat | Halaman pembuka tidak menampilkan tombol Ke atas | Lulus |
| Cadangan | Ada catatan tetapi belum pernah dicadangkan: pengingat tampil | Lulus |
| Cadangan | Ingatkan besok menyembunyikan pengingat hari ini | Lulus |
| Riwayat | Rencana yang sudah ada jadi versi pertama riwayat | Lulus |
| Riwayat | Simpan tanpa perubahan tidak menambah versi | Lulus |
| Riwayat | Ubah level dan batas natrium menambah versi | Lulus |
| Riwayat | Ringkasan menulis perubahan rencana | Lulus |
| Cadangan | Setelah unduh cadangan, pengingat hilang | Lulus |
| PLP | Data latihan lengkap: tren, kartu darurat, dan catatan harian terisi | Lulus |
| PLP | Mode latihan tidak menampilkan pengingat cadangan | Lulus |
| Minggu ini | Kartu Minggu ini merangkum minum, makan, mulut, dan batuk | Lulus |
| Cari | Cari "tersedak" menemukan materi kelas dan bagian lain | Lulus |
| Cari | Cari dua kata menemukan bagian cadangan | Lulus |
| Cari | Ketuk hasil membuka halaman yang tepat | Lulus |
| Cari | Materi kelas IDDSI ada di hasil | Lulus |
| Cari | Ketuk hasil materi membuka materi itu | Lulus |
| Cari | Tidak ada hasil memberi saran kata lain | Lulus |
| Pulang | Daftar persiapan pulang berisi 15 butir | Lulus |
| Pulang | Centang menghitung kemajuan dan tersimpan | Lulus |
| Pulang | Butir yang belum dicentang masuk ringkasan sebagai pertanyaan | Lulus |
| Lab | Hasil angka tanpa satuan ditolak | Lulus |
| Lab | Hasil lab tersimpan dengan satuan dan rujukan dari kertas | Lulus |
| Jurnal | Catatan kosong ditolak | Lulus |
| Jurnal | Catatan dan pertanyaan untuk kontrol tersimpan | Lulus |
| Ringkasan | Ringkasan memuat pertanyaan keluarga, catatan harian, dan hasil lab | Lulus |
| Istilah | Istilah di materi kelas bisa diketuk | Lulus |
| Istilah | Ketuk istilah menampilkan artinya dari Daftar istilah | Lulus |
| Istilah | Tutup dengan Esc dan fokus kembali ke istilah | Lulus |
| Istilah | Istilah tidak ditandai di dalam soal kuis dan tombol | Lulus |
| Istilah | Daftar istilah sendiri tidak ditandai | Lulus |
| Minum | Hari ini menampilkan jumlah minum dalam ml | Lulus |
| Kunjungan | Catatan tanpa nama petugas ditolak | Lulus |
| Kunjungan | Catatan kunjungan tersimpan dan tampil | Lulus |
| Kunjungan | Catatan kunjungan masuk ringkasan | Lulus |
| Kunjungan | Hapus perlu dua kali tekan | Lulus |
| Lembar | Lembar kertas 7 hari memuat nama, rencana, obat, dan 7 baris | Lulus |
| CSV | Unduh semua catatan: minum dan kunjungan dalam satu CSV | Lulus |
| Hari ini ringkas | Kartu obat dan buang air bisa disembunyikan | Lulus |
| Hari ini ringkas | Pilihan sembunyikan tersimpan | Lulus |
| Vital | Tekanan atas tidak lebih besar dari bawah ditolak | Lulus |
| Vital | Angka salah ketik ditolak (tekanan 1300) | Lulus |
| Vital | Gula darah tanpa jenis pemeriksaan ditolak | Lulus |
| Vital | Hanya satu angka tekanan ditolak | Lulus |
| Vital | Pengukuran sah tersimpan dan tampil di tabel | Lulus |
| Buang air | Kartu buang air tampil di Hari ini | Lulus |
| Buang air | Ketuk mencatat dan tombol menunjukkan status | Lulus |
| Obat | Tanpa daftar obat di kartu, kartu Obat hari ini tersembunyi | Lulus |
| Obat | Obat dari kartu darurat tampil di Hari ini | Lulus |
| Obat | Ketuk + dan Batal menghitung pemberian obat | Lulus |
| Ringkasan | Ringkasan memuat tekanan darah, gula, buang air, dan obat | Lulus |
| Tren | Tren memuat grafik tekanan darah dan gula darah | Lulus |
| Panduan | Cari "kartu darurat" menyaring bagian panduan | Lulus |
| Panduan | Kata yang tidak ada memberi pesan jelas | Lulus |
| Panduan | Kosongkan pencarian menampilkan semua bagian | Lulus |
| Kartu | Tombol Darurat menampilkan tautan kartu darurat | Lulus |
| Kartu | Membuka kartu menutup panel darurat | Lulus |
| Kartu | Kartu memuat nama, obat, alergi, dan rencana dari Bab 2 | Lulus |
| Kartu | Nomor HP valid jadi tautan telepon, nomor rusak ditandai | Lulus |
| Kartu | Isi kartu tersimpan dan teks WhatsApp siap | Lulus |
| Kartu | Pasien NPO: kartu menulis tidak boleh lewat mulut, isian tetap ada | Lulus |
| Pengingat | Pasien NPO: pengingat minum dilewati, perawatan mulut tetap | Lulus |
| Pengingat | File kalender: minum 2, mulut 3, timbang mingguan Sabtu | Lulus |
| Pengingat | Jam tidak valid ditolak | Lulus |
| Pengingat | Pilihan pengingat tersimpan | Lulus |
| Tampilan | Ukuran Sangat besar memperbesar tampilan dan tersimpan | Lulus |
| Tampilan | Kembali ke Biasa | Lulus |
| Bacakan | Tombol Bacakan hanya tampil bila ada suara bahasa Indonesia | Lulus |
| Kartu | Cadangan menyertakan kartu darurat dan pengingat | Lulus |
| Tren | Catat makan dengan tanda batuk atau tersedak | Lulus |
| Tren | Ringkasan menghitung batuk atau tersedak 7 hari | Lulus |
| Tren | Tren 14 hari menampilkan 5 grafik | Lulus |
| Tren | Grafik batuk mengajak menyampaikan ke tenaga kesehatan | Lulus |
| Tren | Berat badan hanya hasil timbang (perkiraan tidak masuk) | Lulus |
| Tren | Rentang 30 hari: hitungan target ikut berubah | Lulus |
| Tren | Grafik punya tabel angka sebagai alternatif teks | Lulus |
| Berbagi | Tautan WhatsApp ringkasan berisi isi ringkasan | Lulus |
| Tren | Pasien tidak lewat mulut: grafik minum dan makan disembunyikan | Lulus |
| Peran | Halaman pembuka menampilkan lima pilihan peran | Lulus |
| Peran | Pilih Ahli gizi: teks, langkah, dan tombol menyesuaikan | Lulus |
| Peran | Hari ini menampilkan petunjuk untuk ahli gizi | Lulus |
| Peran | Kolom "Ditetapkan oleh" memberi contoh sesuai peran | Lulus |
| Peran | Ganti peran dari Data saya tersimpan (Keluarga pasien) | Lulus |
| Peran | Peran pengasuh tidak menampilkan petunjuk tambahan di Hari ini | Lulus |
| PLP | Peran PLP menampilkan tombol Isi data contoh | Lulus |
| PLP | Data contoh terisi dan bilah Mode latihan tampil | Lulus |
| PLP | Hari ini memakai rencana contoh (target 8 gelas, 2 tercatat) | Lulus |
| PLP | Hapus data latihan: catatan hilang, peran tetap | Lulus |
| PLP | Data contoh menolak mengisi bila perangkat sudah berisi catatan | Lulus |
| Masukan | Halaman Beri masukan: peran terisi otomatis, enam pernyataan | Lulus |
| Masukan | Tanpa penilaian dan pernyataan data pasien, masukan ditolak | Lulus |
| Masukan | Ganti peran ke Perawat: pernyataan ikut berubah | Lulus |
| Masukan | Masukan tersimpan dan teks siap dikirim | Lulus |
| Masukan | Rekap di perangkat menghitung masukan per peran | Lulus |
| Masukan | Rekap CSV terunduh, isi teks aman dari rumus spreadsheet | Lulus |
| Masukan | Tanpa server, tombol kirim ke server tidak tampil | Lulus |
| Umum | Tidak ada galat JavaScript | Lulus |

## Yang belum diuji

- **Uji dengan pengasuh sungguhan (Gerbang 4).** Belum dilakukan. Lihat `UJI-PENGGUNA.md`.
- **Ketepatan klinis isi** (materi kelas, ide menu, teks panduan) belum ditinjau tenaga kesehatan.
- **Peramban Safari di iPhone dan peramban HP kelas bawah** belum diuji langsung. Uji di atas memakai Chrome.
- **Pembaruan versi PWA** diuji secara logika kode (pita "Versi baru" dan pesan SKIP_WAITING), belum diuji dengan dua rilis nyata berturut-turut.
- **Penyedia AI sungguhan** (OpenRouter, Gemini) belum diuji ulang di v6; perubahan server hanya menambah kode akses dan konteks NPO.

## Cara menjalankan ulang

```
cd pengembangan
python3 build.py          # menulis index.html, sw.js, manifest di akar repo
cd .. && python3 -m http.server 8765 --bind 127.0.0.1
node pengembangan/tests/run.mjs   # butuh Playwright dan Chrome
```


## Belum diuji di perangkat nyata (6.4.0)

- Bacakan materi belum diuji dengan suara bahasa Indonesia sungguhan (peramban uji tidak punya suara). Uji di Android dan iPhone.
- File pengingat .ics belum diuji impor di Google Kalender Android dan Kalender iPhone.
- Ukuran tampilan memakai CSS zoom; periksa di Safari iPhone dan Firefox Android.
