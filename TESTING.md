# Hasil pengujian SANTAP v6.0

Tanggal uji: 29 November 2026. Alat: Playwright dengan Google Chrome, server lokal. Skrip: `pengembangan/tests/run.mjs`.

**Ringkasan: 89 dari 89 uji otomatis lulus.**

Lingkungan yang diuji: HP 390 x 844 (tema terang), desktop 1280 x 860 (tema gelap mengikuti sistem dan gerak dikurangi), mode luring setelah service worker terpasang.

Uji tambahan di luar skrip: server opsional dijalankan dengan PHP 8 bawaan dan penyedia `mock`. Hasil: permintaan GET dijawab 405 (deteksi server berjalan), POST tanpa kode akses dijawab 401, POST dengan kode benar dijawab 200, dan dari peramban kotak "Baca foto otomatis" serta "Tanya otomatis" muncul dan berfungsi setelah kode diisi di halaman Data saya.

| Modul | Uji | Hasil |
|---|---|---|
| Audit 1 Antropometri | Mulyasari L LILA 28 = 65,63 kg | Lulus |
| Audit 1 Antropometri | Gibson tidak boleh dipakai sebagai angka utama | Lulus |
| Audit 1 Antropometri | IMT tanpa celah (25,05 dan 30) | Lulus |
| Audit 1 Antropometri | Formula belum diverifikasi tersembunyi tanpa mode peneliti | Lulus |
| Audit 1 Antropometri | Angka utama BB = Mulyasari, bukan rata-rata | Lulus |
| Audit 1 Antropometri | Ketidakpastian SEE tampil | Lulus |
| Audit 1 Antropometri | Mode peneliti: Gibson hanya pembanding | Lulus |
| Audit 1 Antropometri | Formula TB belum diverifikasi: tidak ada angka utama, IMT tidak dihitung | Lulus |
| Audit 1 Antropometri | IMT dihitung dari formula yang boleh dipakai | Lulus |
| Audit 1 Antropometri | LILA dalam mm ditolak dengan pesan | Lulus |
| P1 Buku Harian | Simpan BB perkiraan ke catatan berat ditandai perkiraan | Lulus |
| P1 Buku Harian | Minum: tambah 3, batal 1 = 2 gelas | Lulus |
| P1 Buku Harian | Hari ini menampilkan target dari Bab 2 | Lulus |
| P1 Buku Harian | Catat sisa makan pagi dari Hari ini | Lulus |
| P1 Buku Harian | Ubah (batal) sisa makan | Lulus |
| P1 Buku Harian | Perawatan mulut pagi tercatat | Lulus |
| P1 Buku Harian | Berat di luar batas ditolak | Lulus |
| P1 Buku Harian | Perubahan berat hanya dari timbang (minus 1 kg, perkiraan diabaikan) | Lulus |
| P1 Buku Harian | Grafik berat tampil dengan dua jenis titik | Lulus |
| P1 Buku Harian | Perawatan mulut siang dari Bab 5 | Lulus |
| Audit 2 IDDSI dan NPO | Status awal: level dimatikan | Lulus |
| Audit 2 IDDSI dan NPO | Tanpa penetap dan tanggal: tidak tersimpan sebagai "dicatat" | Lulus |
| Audit 2 IDDSI dan NPO | Pesan galat tampil | Lulus |
| Audit 2 IDDSI dan NPO | Tanggal masa depan ditolak | Lulus |
| Audit 2 IDDSI dan NPO | Rencana dicatat dengan penetap dan tanggal | Lulus |
| Audit 2 IDDSI dan NPO | Kalimat obat mengikuti dokter atau apoteker | Lulus |
| Audit 2 IDDSI dan NPO | Target minum di luar batas ditolak | Lulus |
| Audit 2 IDDSI dan NPO | Hari ini menandai "perlu konfirmasi" | Lulus |
| Audit 2 IDDSI dan NPO | NPO mematikan pilihan level | Lulus |
| Audit 2 IDDSI dan NPO | NPO: Hari ini menyembunyikan minum dan tombol makan | Lulus |
| Audit 2 IDDSI dan NPO | NPO: perawatan mulut tetap ada | Lulus |
| Audit 2 IDDSI dan NPO | NPO: menu dimatikan | Lulus |
| Audit 2 IDDSI dan NPO | Kembali ke lewat mulut tersimpan | Lulus |
| P5 Kontrol | Jadwal tanpa tanggal ditolak | Lulus |
| P5 Kontrol | Jadwal kontrol tersimpan dengan pertanyaan | Lulus |
| P5 Kontrol | File kalender .ics valid | Lulus |
| P5 Kontrol | Ringkasan memuat rencana, minum, mulut, berat, kontrol | Lulus |
| P5 Kontrol | Ringkasan tanpa em-dash | Lulus |
| P5 Kontrol | Hari ini menampilkan kontrol berikutnya | Lulus |
| P3 Vitamin K | Vitamin K tersembunyi tanpa warfarin | Lulus |
| P3 Vitamin K | Vitamin K muncul bila warfarin dicentang | Lulus |
| P3 Vitamin K | Porsi tersimpan, nilai di luar batas ditolak | Lulus |
| P3 Vitamin K | Tidak ada saran dosis | Lulus |
| P6 Menu | Persetujuan wajib nama ahli gizi | Lulus |
| P6 Menu | Ide masuk daftar disetujui dengan nama dan tanggal | Lulus |
| P6 Menu | Ide beda level tidak bisa disetujui | Lulus |
| P6 Menu | Rencana mingguan hanya dari menu disetujui | Lulus |
| P6 Menu | Pilihan rencana tersimpan | Lulus |
| P6 Menu | Tidak ada angka gizi di ide hidangan | Lulus |
| Bab 4 Cek label | Pantangan pasien terdeteksi | Lulus |
| Bab 4 Cek label | Persen batas natrium dihitung | Lulus |
| Bab 4 Cek label | Alergen gluten dan susu terdeteksi | Lulus |
| Bab 4 Cek label | JSON AI: angka negatif dibuang, simpan terkunci sampai dicocokkan | Lulus |
| Bab 4 Cek label | Setelah dicocokkan, simpan aktif | Lulus |
| P7 Kelas | Kuis benar menandai materi selesai | Lulus |
| P7 Kelas | Umpan balik tetap tampil setelah dirender ulang | Lulus |
| P7 Kelas | Kuis salah tidak menandai selesai, kunci jawaban ditampilkan | Lulus |
| P4 Cek diri pengasuh | Cek diri memberi saran tanpa skor | Lulus |
| P4 Cek diri pengasuh | Jawaban cek diri tidak disimpan | Lulus |
| Bab 7 Tanya | Kata darurat langsung diarahkan ke IGD tanpa AI | Lulus |
| Bab 7 Tanya | Salin untuk AI saya memuat aturan NutriBestie dan pertanyaan | Lulus |
| Bab 7 Tanya | Tanpa server, kotak tanya otomatis tersembunyi | Lulus |
| Audit 4 Privasi dan data | Cadangan berisi data, tanpa kode akses | Lulus |
| Audit 4 Privasi dan data | File cadangan tidak valid ditolak | Lulus |
| Audit 4 Privasi dan data | Hapus perlu dua kali tekan | Lulus |
| Audit 4 Privasi dan data | Hapus semua data berhasil | Lulus |
| Audit 4 Privasi dan data | Pulihkan cadangan mengembalikan data | Lulus |
| Audit 4 Privasi dan data | Tidak ada permintaan ke host luar (termasuk Google Fonts) | Lulus |
| Layout | Tab bab tampil di halaman bab | Lulus |
| Layout | Tab bab tersembunyi di halaman informasi | Lulus |
| Layout | Tautan ke subbagian membuka halaman induknya | Lulus |
| Layout | Tautan Cek diri membuka Bab 6 | Lulus |
| Layout | HP 390: tidak ada geser ke samping | Lulus |
| Layout | Tombol Darurat menampilkan SeGeRa Ke RS | Lulus |
| Layout | HP 390: semua halaman tanpa geser ke samping | Lulus |
| Layout | Desktop: tab bawah tersembunyi | Lulus |
| Layout | Desktop: tab bab di kanan seperti buku | Lulus |
| Panduan | Panduan memuat daftar isi, 16 bagian, dan istilah | Lulus |
| Aksesibilitas | Semua tombol yang terlihat setinggi minimal 44 px | Lulus |
| Aksesibilitas | Semua isian punya label | Lulus |
| P2 Luring (PWA) | Service worker aktif dan cache terisi | Lulus |
| P2 Luring (PWA) | Aplikasi terbuka saat luring | Lulus |
| P2 Luring (PWA) | Penanda Luring tampil | Lulus |
| P2 Luring (PWA) | Huruf tetap termuat saat luring | Lulus |
| P2 Luring (PWA) | Mencatat tetap bisa saat luring | Lulus |
| P2 Luring (PWA) | Manifest lengkap (nama, ikon 192 dan 512, standalone) | Lulus |
| Tema | Mode gelap mengikuti sistem | Lulus |
| Tema | Gerak dikurangi: animasi dimatikan | Lulus |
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
