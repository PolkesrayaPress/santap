# SANTAP: Sistem Desain (Master)

Sumber palet: Visme, "50 Gorgeous Color Schemes From Award-Winning Websites", skema **#50 Lively Yet Soothing**.
Dipilih karena cocok untuk aplikasi kesehatan (teal dan mint menenangkan), terasa hangat dan "dapur" (mentega dan kuning telur), dan berbeda dari aplikasi kesehatan umum yang serba biru-cyan.

## 0. Tata letak v6: Buku Rawat + Hari ini

- **Logo (6.0.1):** piring dilihat dari atas (lingkaran krem dan abu), garis denyut teal di dalam piring, daun mint di tepi kanan atas, di atas kotak teal sudut membulat. Tagline resmi: Sajian Aman, Nutrisi Tepat, Asuhan Pascastroke.
- **Tautan navigasi** di kaki halaman dan kartu Hari ini berupa tombol berikon (`.fbtn`, `.lbtn`), tanpa garis bawah. Tautan di tengah kalimat tetap bergaris bawah agar terbedakan dari teks biasa.

- **Hari ini** adalah pusat kegiatan harian (kartu minum, urutan makan dan perawatan mulut, pengingat timbang). Desktop: kolom utama + kolom samping 340 px.
- **Tujuh bab bernomor** (1 Ukur sampai 7 Tanya) dengan angka bab besar Fraunces, kertas bergaris (`--paper`, `--rule`), dan tab pembatas berwarna `.t1` sampai `.t7`. HP: tab bab mendatar di atas, dapat digeser. Desktop (900 px ke atas): tab bab di sisi kanan seperti pembatas buku.
- **Tab bawah HP** (lima item, tombol kamera bulat di tengah) hanya di bawah 900 px. Header desktop memuat Hari ini, Buku rawat, Kontrol, Panduan, Keamanan.
- Tombol **Darurat** selalu ada di header; panel SeGeRa Ke RS terbuka di bawah header.
- Huruf disimpan sendiri di `fonts/` (Fraunces 600 dan 700, Atkinson Hyperlegible 400 dan 700). Tidak memuat Google Fonts.
- Target sentuh minimal 44 px (tombol cepat 46 px). Semua animasi mati bila pengguna memilih gerak dikurangi.

## 1. Token primitif

| Token | Nilai | Asal |
|---|---|---|
| `--teal-700` | `#046670` | Visme #50 |
| `--mint-200` | `#9FECDA` | Visme #50 |
| `--butter-50` | `#FEF9C7` | Visme #50 |
| `--yolk-300` | `#F7E280` | Visme #50 |
| `--stone-100` | `#EDE9E5` | Visme #50 |
| `--teal-900` | `#0B3B40` | Turunan gelap untuk teks |
| `--teal-950` | `#062A2F` | Turunan untuk latar mode gelap |
| `--danger-700` | `#B3261E` | Semantik darurat, bukan warna merek |

## 2. Token semantik

| Peran | Terang | Gelap |
|---|---|---|
| Latar halaman `--bg` | `#F6F3EE` | `#062A2F` |
| Permukaan kartu `--surface` | `#FFFDF6` | `#0B3B40` |
| Teks utama `--ink` | `#0B3B40` | `#FEF9C7` |
| Teks pendukung `--ink-2` | `#046670` | `#9FECDA` |
| Tombol utama `--pri` / `--on-pri` | `#046670` / `#FEF9C7` | `#F7E280` / `#0B3B40` |
| Aksen (nomor langkah, garis header, menu aktif) | `#F7E280` dengan teks `#0B3B40` | sama |
| Isian dari AI `--ai-bg` | `#FEF9C7` + garis putus teal | `#2E3A1A` |
| Status baik / perlu perhatian / bahaya | mint / mentega / merah muda, selalu disertai teks | versi gelap |
| Pita darurat `--sos` | `#B3261E` dengan teks putih | sama |

## 3. Kontras yang sudah diperiksa (WCAG)

| Pasangan | Rasio |
|---|---|
| Teal `#046670` di atas mentega `#FEF9C7` | 6,24 : 1 |
| Teal di atas putih | 6,69 : 1 |
| Teks gelap `#0B3B40` di atas mentega | 11,43 : 1 |
| Teks gelap di atas kuning telur `#F7E280` | 9,42 : 1 |
| Teks gelap di atas mint | 9,04 : 1 |
| Kuning telur di atas teal (header) | 5,14 : 1 |

Aturan: mint dan kuning telur **tidak dipakai sebagai warna teks** di latar terang.

## 4. Tipografi

- Judul: **Fraunces** (serif lembut, sumbu SOFT 100), bobot 600 sampai 700.
- Isi: **Atkinson Hyperlegible** 17 px, tinggi baris 1,6, dirancang untuk pembaca dengan penglihatan menurun.
- Ukuran minimum 13 px; tombol dan isian minimal 44 sampai 46 px tingginya.

## 5. Bentuk dan gerak

- Sudut 20 px; ikon modul dan ilustrasi memakai sudut organik (satu sudut lebih kecil).
- Animasi: garis denyut berjalan, uap mangkuk naik, matahari bergerak pelan, kartu muncul saat digulir, transisi halaman 350 ms. Semua mati bila pengguna memilih "kurangi gerakan".

## 6. Komponen

| Komponen | Normal | Hover | Fokus | Nonaktif |
|---|---|---|---|---|
| Tombol utama | latar `--pri`, teks `--on-pri` | lebih terang 12% | cincin 3 px `--focus` | opasitas 45% |
| Tombol garis | transparan, garis `--pri` | lebih terang | cincin 3 px | opasitas 45% |
| Isian | latar `--bg`, garis `--line` | garis mint | cincin 3 px | |
| Pil status | latar status, teks status | | | |

## 7. Larangan

- Jangan menulis nilai hex langsung di komponen baru; pakai token semantik.
- Jangan memakai warna sebagai satu-satunya penanda status; selalu sertakan teks.
- Merah hanya untuk keadaan darurat dan bahaya.
