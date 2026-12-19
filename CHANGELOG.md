# v1.0.0-rc13-design2.7-manualai1 (kandidat staging)

- Tempatkan pilihan AI mandiri sebelum formulir, ringkas petunjuk empat langkah, dan fokuskan isian nama setelah impor JSON.
- Aktifkan bantuan AI mandiri melalui salin instruksi dan impor JSON, sambil mempertahankan isian manual.
- Otomatiskan satuan jumlah saat dasar angka dipilih; saat jenis makanan berganti, kosongkan draf lama.
- Nama hasil AI yang kosong tetap kosong dan perlu diisi sebelum menghitung.
- OCR lokal dan gateway API tetap tidak tersedia pada rute Periksa makanan.

# v1.0.0-rc13-design2.7-manualai1 (kandidat staging)

- Menu Periksa makanan memakai isian label manual; OCR, gateway API dan impor AI tidak tampil atau aktif pada rute ini.
- Perhitungan, konfirmasi, catatan dan penyimpanan tetap menggunakan mekanisme semula.

# v1.0.0-rc13-design2.7-manualai1 (kandidat staging)

- Terima nama AI yang tidak diketahui sebagai kosong; minta pengguna mengisinya sebelum menghitung.
- Pertahankan validasi basis, mode, konfirmasi, dan nama maksimum 200 karakter.
- Tidak mengubah OCR atau koneksi AI.

## RC13-design2.7-i18n3 | Staging
- Panduan foto label dekat alat OCR. Mesin OCR dan data tidak diubah.

## RC13-design2.7-i18n2 (staging)
- Compact icon theme control and explicit ID/EN segments.
- Strict joined nutrient-name OCR table replay fix.

# RC13-design2.7-i18n1 | staging candidate

- Add ID/EN control next to existing theme toggle. Indonesian default; language choice stored separately. English preview translates shell and home, including menus for both user modes. Tool workflows remain Indonesian with explicit preview notice. Switching language does not rerender, reload, or change OCR/input state.
- Add developer-only diagnostic1 files with retry for temporary asset download errors. Vendor OCR assets and OCR/parser logic unchanged. The diagnosis still reports OCR baseline 2.7 plus diagnosticVersion.
- No Android conversion or production deployment.

# RC13-design2.7 | Table & Unit Intelligence (STAGING kandidat)
Draf tabel dari satu foto dengan judul kolom eksplisit, pemilihan dasar angka, pemisahan %AKG dan penolakan satuan/kolom ambigu. Per kemasan hanya referensi; tidak ada konversi otomatis. Lihat docs/SARING_RC13-design2.7_PANDUAN.md dan docs/ocr-check-design2.7.html. Validasi label nyata dan hak distribusi belum tuntas.

# RC13-design2.6 | Ingredient Intelligence (STAGING kandidat)
Ekstraksi draf komposisi satu foto, pratinjau istilah natrium dari kamus existing, konfirmasi produk sama sebelum mengisi komposisi. Tidak menghitung natrium dari komposisi. Lihat docs/SARING_RC13-design2.6_PANDUAN.md dan docs/ocr-check-design2.6.html. Hak data dan validasi runtime/domain belum tuntas.

# RC13-design2.5 | Nutrition Label Intelligence (STAGING kandidat)
Draf OCR satu foto diperluas: energi, protein, lemak total, karbohidrat, gula; lemak jenuh hanya referensi teks. Angka ambigu ditolak; verifikasi pengguna dan dasar natrium tetap wajib. Mesin/model, formula, data, penyimpanan, desain dan seluruh rute existing dipertahankan. Lihat docs/SARING_RC13-design2.5_PANDUAN.md. Diagnostik docs/ocr-check-design2.5.html. Hak distribusi dan validasi runtime/domain belum tuntas.

# RC13-design2.4 | Intelligent Image Processing (STAGING candidate)
- Editor foto opsional sebelum OCR: rotasi per 90°, crop tepi, kecerahan/kontras, abu-abu, pratinjau dan reset per foto; asli dipertahankan.
- Penggantian foto aktif secara eksplisit membatalkan hasil OCR/draf lama.
- Penanda versi diagnostik diselaraskan, URL baru tersedia. Tidak ada perubahan engine, data, formula (kecuali versi), storage atau menu.
- Pengujian komponen terisolasi bukan validasi OCR label nyata atau aplikasi menyeluruh.

# RC13-design2.3 | OCR label draft (STAGING candidate)
One selected photo can fill conservative draft sodium, serving size and package count after explicit replacement confirmation. Basis and quantity still require human review; manual and AI paths retained. New diagnostic URL docs/ocr-check-design2.3.html. No crop/rotation or OCR accuracy claim.

# RC13-design2.2 | OCR startup diagnosis (STAGING candidate)
Worker-reported startup errors now propagate to the adapter; synthetic-label developer diagnostic checks eight relevant asset hashes and logs actual startup phase and error. No engine, model, nutrition, UX layout or storage changes. Actual browser recognition remains unverified. See docs/SARING_OCR_RC13-design2.2.md. Do not publish before required tests and rights.

# RC13-design2.1 | OCR runtime integration (STAGING candidate)
Pinned Tesseract.js 6.0.1, core 6.0.0 and Indonesian/English models bundled. Existing UX, calculations and verification unchanged. See docs/SARING_OCR_RC13-design2.1.md for actual verification status. Earlier entries historical. Do not publish before data rights and required tests.

# RC13-design2 | Candidate staging incomplete
- Native blank/error falls back per photo; progress, cancel, separate results and specific messages. Manual verification preserved.
- Added licensed ind/eng models only; Tesseract.js browser engine remains blocked by asset retrieval.
- No formula, recipe, storage, AI, palette, navigation or Android change. Browser runtime and domain validation remain open.

# RC13-design1 | Design & UX Foundation (staging terbatas)
Beranda dan navigasi lebih terarah, Periksa makanan empat langkah, detail gizi terbuka default untuk tenaga kesehatan. Semua kontrak domain dipertahankan. Lihat docs/DESIGN_SYSTEM_RC13-design1.md. Pengujian aplikasi lengkap belum dilakukan; hak distribusi belum dikonfirmasi, jangan publikasikan. Riwayat di bawah historis.

# 1.0.0-rc12 | Candidate staging terbatas, batch 01
- OCR hanya menyarankan angka pada baris natrium yang jelas dan tunggal, bukan zat gizi lain atau senyawa natrium.
- Pergantian foto/jenis dan impor AI mengosongkan konteks lama; basis dan satuan harus dipilih jika angka diketahui. Hasil lama disembunyikan saat isian berubah.
- Katalog, formula, CSS, penyimpanan, SANTAP dan prompt AI tidak diubah. Audit inventaris sumber saja, Progas belum ditranskripsi seluruhnya.
- Browser, validasi domain, hak dan persetujuan publik belum terpenuhi.

# 1.0.0-rc11.2 | Candidate staging terbatas
- Menu Resep Nusantara berdiri sendiri di sidebar, beranda, footer dan tautan Masak lebih sehat pada kedua mode; 7/8 menu utama. Rute lama tetap.
- Pemuatan otomatis katalog 376 entri dari aset aplikasi, tanpa impor JSON atau menu penyimpanan resep untuk pengguna. Pencarian nama/bahan, wilayah, pagination, status gagal dan coba lagi; filter telaah lanjutan khusus tenaga kesehatan.
- Semua angka gizi sumber tambahan dikosongkan pada katalog turunan, sumber/halaman dan fragmen bahan dipertahankan. Draf bahan tanpa angka/satuan/porsi; konfirmasi manusia tetap wajib.
- Entry point dan modul berubah menggunakan query versi; cache PWA diperbarui. Kode lama yang mungkin tersimpan tidak dihapus secara destruktif. Tidak ada perubahan formula, storage, AI, CSS atau data Dayak.
- Hak redistribusi belum terkonfirmasi, domain/browser/regresi menyeluruh belum lulus. Paket hanya uji lokal/staging terbatas.

# 1.0.0-rc10.2 | Candidate
- Petunjuk kembali ke SARING setelah blok JSON pada keenam mode.
- Parser menerima petunjuk tetap persis hanya setelah satu blok; prosa bebas tetap ditolak.
- Petunjuk lokal dipertegas; schema, formula, API-off, data dan CSS tetap.

# 1.0.0-rc10.1 | Candidate

- Prompt enam mode meminta satu blok kode JSON yang dapat disalin, tanpa prosa tambahan.
- Petunjuk Copy dan Tempel di panel NutriBestie. Parser, schema, mode guard dan formula tidak berubah.
- Sinkronisasi versi/cache.

# 1.0.0-rc10 | Candidate
- Reuse core recipeInsights; optional separate portions and measured cooked weight; compare total, per portion, per 100 g separately.
- Block synthetic demo and incomplete final sodium drafts; no automatic save. Reset clears stale confirmation.
- No new source data, API, menus, CSS or storage changes. Scientific, rights and runtime gates remain open.

# 1.0.0-rc9 | 2026-12-14 | Candidate
- Add lexical ingredient review mapping and filter; retain raw ingredients and pending flags.
- No sodium autofill, API, new menu, storage or formula change.
- Local JSON remains separate; full domain/rights and runtime gates open.

# RC8 | 1.0.0-rc8 (2026-12-14)

- Nonaktifkan gateway API dari entry point dan precache; arsip client RC7 tetap tidak terhubung.
- Satukan prompt, tautan AI pribadi, JSON dan pemeriksaan dalam satu panel opsional; alternatif salin manual, JSON fence, dan pemeriksaan mode.
- Enam kegiatan bersama, satu evaluasi profesional; submenu di bagian atas, footer dan beranda mengikuti mode. URL, database, CSS, formula dan penyimpanan dipertahankan.
- Cache/version RC8; uji terbatas, bukan STABLE.

# RC7 | 1.0.0-rc7 (2026-12-14)

- Registry tetap Gemini/OpenRouter Free, konfirmasi Free Tier Gemini, capability gate dan konfigurasi aktif/nonaktif.
- Cooldown isolate pada 429/5xx/network, bounded fallback dan metadata model requested/reported.
- Status konfigurasi tanpa upstream, protokol RC7, persetujuan foto dibatalkan jika konfigurasi berubah, batas respons gateway.
- Pilot terbatas; tidak ada jaminan billing/kuota atau audit domain, live API dan browser native belum ditutup.

# RC6 | 1.0.0-rc6 (2026-12-14)

- NutriBestie dual API via gateway terpisah, mode manual/otomatis, tes koneksi sintetis, persetujuan foto, validasi draf dan token sesi.
- Preservasi menu, CSS, data, formula; cache RC6; update FAQ dan dokumentasi.
- Kandidat uji terbatas. Live API, full runtime, domain/rights belum ditutup.

# RC5 | 1.0.0-rc5 (2026-12-14)

- Panel telaah lokal Nusantara, validasi JSON, pencarian dan provenance. Tidak ada perubahan formula atau penyimpanan.
- Dataset terpisah; hak dan unit natrium belum diverifikasi.
- UPDATE parsial, bukan FULL.

# RC4 | 1.0.0-rc4 (2026-12-13)

- Pencarian kandidat natrium lokal bersama untuk dua mode: OFF Indonesia dan staging Gizipedia/NilaiGizi.id, tanpa Shelfpedia baru.
- Validasi angka mentah OFF, GTIN, basis, sumber dan konflik; per 100 g/mL tidak ditebak.
- Draf kalkulator setelah konfirmasi label; konfirmasi kalkulator tetap wajib.
- Penyimpanan tambahan hanya dalam sesi, tidak mengubah katalog atau data pribadi.
- Version/cache diperbarui; 150 aset lama identik. Kandidat uji terbatas, tidak ada deployment.

# RC2 | 1.0.0-rc2 (2026-12-11)

- Enam kegiatan masyarakat dan 12 modul tenaga kesehatan; preferensi lokal, navigasi dan footer adaptif.
- Kalkulator label per sajian ke gram/mL dan per porsi; Smart Kitchen dengan skenario Juhu, garam/MSG 393/123 mg/g dan data tak lengkap.
- Telaah sebagian kriteria natrium CISDI, panduan edukasi PERSAGI, pusat referensi.
- Tidak ada perubahan skema penyimpanan, data, foto, rumus core selain versi. Kandidat uji terbatas; tidak ada deployment.

# RC1 — 1.0.0-rc1 (2026-12-11)

- Tabel ALG 39 komponen, 6 kelompok, sumber BPOM 10/2026 Lampiran III.
- Sumber produk kemasan dan telaah JSON sementara, validasi barcode, basis, satuan, status sumber, izin dan konfirmasi; tanpa penimpaan katalog atau catatan.
- Versi/cache RC1; UI, seluruh aset, 12 modul, schema dan formula existing tetap.
- Kandidat uji terbatas, bukan rilis publik stabil. Tidak ada dataset eksternal baru.

# CHANGELOG

## v0.8.6-alpha34
- Panel referensi BPOM 10/2026 pada modul 01: enam ALG natrium, persen label, simulasi Nutri-Level minuman dengan guard kategori, pemanis, laktosa dan basis, sepuluh contoh takaran saji dan masa peralihan.
- Tidak mengubah mesin konsumsi, AKG, acuan WHO, foto, desain atau penyimpanan.

## v0.8.5-alpha33
- Alat referensi AKG read-only di modul 07: 21 kelompok dan lima tambahan maternal, natrium/kalium/klor. Sumber Tabel 3 Permenkes 28/2019. Tidak mengubah acuan WHO, data pengguna, aset atau CSS.
- Panduan, rujukan dan cache diperbarui. Audit ALG/ING BPOM 10/2026 terpisah.

## v0.8.4-alpha32
- Hotfix thumbnail beranda: frame blok, cover eksplisit pada gambar loaded, CSS URL berversi dan precache URL yang sama. Seluruh foto, hero, domain dan penyimpanan tetap.

## v0.8.3-alpha31

- Revisi khusus gambar beranda sesuai referensi pemilik: empat thumbnail full-bleed 4:3 dengan cover dan titik fokus, hero transparan diperbesar secara proporsional menggunakan foto asli. Identitas, susunan panel, teks, modul, kredit dan data tetap.

## v0.8.2-alpha30

- Hotfix beranda: lima foto dokumentasi pribadi sesuai kategori; kredit lengkap pemilik foto, framing contain responsif, cache versi baru. Tidak ada perubahan domain atau atlas.

## v0.8.1-alpha29

- Runtime hardening: penolakan penulisan snapshot lama di transaksi IndexedDB; ekspor membaca catatan tersimpan terbaru.
- Precache reload, pembatasan URL cache, pemeriksaan hash foto atlas dan cache bertahap; tidak ada fallback beranda untuk halaman tak dikenal.
- Batas waktu deteksi OCR opsional dan cleanup. Tesseract belum dibundel. Tidak ada perubahan database, foto, tema, atau 12 modul.

## v0.8.0-alpha28
- Tren natrium tercatat 7/30 hari pada Catatan makan: subtotal aktual, kelengkapan, rencana terpisah, kontributor berdasarkan nama, hari kosong bukan nol.
- Tantangan Bijak Garam 30 Hari pada Kebiasaan sehat keluarga: konfirmasi tindakan hari ini, batal tanda, mulai ulang dengan konfirmasi, field cadangan opsional. Tidak ada klaim hasil klinis.
- Pertahankan 12 modul, data, foto, desain dan mesin OCR sebelumnya. Kandidat uji lokal, tanpa deployment.

## v0.7.9-alpha27
- Smart Barcode: foto galeri/kamera (jika tersedia), BarcodeDetector opsional dan decoder lokal EAN-13/EAN-8/UPC-A untuk foto jelas, validasi checksum, pencarian tepat dengan konfirmasi serta fallback manual.
- Label review: pisahkan hasil OCR tiap foto; pilih teks sebelum ekstraksi, jangan langsung mengisi natrium; tahan hasil lama setelah foto/route berubah. Tesseract mandiri belum dibundel, native OCR dan kamera belum diuji nyata.
- Pertahankan katalog, foto, desain, 12 modul dan skema; sinkronisasi versi/cache, bukti uji dan distribusi. Kandidat uji lokal, bukan izin publikasi.

## v0.7.8-alpha26
- Audit struktur katalog, pencocokan 21 nilai natrium lokal dan 12 rujukan TKPI terhadap sumber, delapan kelompok kasus uji ilmiah sintetis dan instrumen telaah/UAT.
- Perbaikan parser petunjuk label: jangan mengambil bagian angka bertanda, berkelompok, desimal atau rentang ambigu; angka eksplisit termasuk 0 mg tetap memerlukan konfirmasi.
- Tidak ada data baru, perubahan desain, schema atau deployment; validasi ahli, hak sumber dan runtime native tetap terbuka.

## v0.7.7-alpha25
- Local Menu Planner dalam modul 07: menu lintas tanggal, waktu makan, kategori pangan, basis/jumlah, sumber dan konfirmasi; edit/hapus dan ringkasan per waktu makan.
- Cari pangan/resep Dayak dan rujukan TKPI/umum; salin nama serta sumber tanpa mengisi otomatis nilai natrium. Draf hasil perhitungan dapat disalin ke form tanpa penyimpanan otomatis.
- Total sehari hanya jika menu tidak kosong, semua nilai diketahui dan pengguna mengonfirmasi kelengkapan. Tidak menggabungkan rencana dengan konsumsi aktual.
- Field cadangan opsional menuPlans, maksimal 200 komponen. Cadangan lama diterima. Ekspor terpisah sebelum rollback. Tidak ada perubahan nilai gizi, foto, desain atau jumlah modul.

## v0.7.6-alpha24
- Visual Portion Intelligence: contoh berat bersih yang ditimbang sendiri, kondisi pangan, tanggal, foto pribadi opsional, simpan/hapus/cadangan lokal.
- Kalkulator dan resep menggunakan contoh gram hanya dengan nama cocok dan konfirmasi; berat lama ditandai sebagai perkiraan untuk porsi baru. Tidak mengisi natrium dari foto, tidak mengubah takaran awal resep.
- Skema cadangan 1.0 menerima field portions opsional, maksimal 30 catatan; peringatan rollback karena versi lama mengabaikan field ini.
- Data, atlas, desain, identitas, rumus dan 12 modul lama dipertahankan. Pengujian native IndexedDB/hosting belum terverifikasi.

## v0.7.5-alpha23
- Kepanjangan SARING ditampilkan secara konsisten: Sistem Analisis dan Rekomendasi Interaktif tentang Natrium dan Garam. Slogan tetap.
- Modul resep menampilkan kontribusi natrium per bahan, sumber, basis angka dan perubahan awal/baru. Persentase tidak ditampilkan jika total tidak lengkap atau awal nol.
- Identitas resep sumber dipertahankan pada contoh dan draf; perubahan masukan membatalkan hasil lama. Perubahan nama/basis mengosongkan angka dan sumber; perubahan satuan mengosongkan takaran.
- Tidak ada perubahan database, foto, rumus dasar, desain palet atau skema penyimpanan. Pembatasan resep pengawetan tetap.
- Paket untuk uji lokal/terbatas, hak redistribusi dan validasi ilmiah belum selesai.

## v0.7.4-alpha22

- Tambah atlas visual 119 aset, metadata berbasis ID dan pemetaan sumber; tidak mengubah data gizi.
- Tambah tampilan visual di modul 04, foto resep di modul 06, dan pengelola foto satuan/massal (ZIP) dengan ekspor perubahan.
- Hak publikasi belum dikonfirmasi; kandidat lokal saja.

## v0.7.3-alpha21

- Filter kelengkapan natrium, variasi ejaan pangan lokal, pencarian resep berdasarkan bahan dan status template.
- Dua belas rujukan TKPI yang ditelusuri ke halaman dan kode pangan, terpisah dari data buku.
- Pemilihan sumber per bahan dengan konfirmasi dan angka tetap kosong; perubahan satuan mengosongkan jumlah agar tidak ditafsirkan ulang.
- Peringatan khusus wadi; data, desain, foto, dan penyimpanan lama tetap.

## v0.7.2-alpha20

- Pembingkaian foto potret Catat Makanan yang menjaga mangkuk tetap utuh dan terpusat tanpa mengubah file foto.
- Menyelaraskan versi HTML, package.json, mesin dan cache.

## v0.7.1-alpha19

- Hotfix tampilan kartu **Catat makanan** dan kartu foto lain di beranda: posisi gambar diubah ke **center** agar subjek utama tidak terpotong ke sisi atas atau bawah.
- Tidak ada perubahan data, database, atau isi modul.

## v0.7.0-alpha18
- Tambah 85 entri pangan lokal Dayak, 68 profil gizi pada daftar umum, 17 identitas tanpa tabel.
- Tambah 75 contoh resep dari dua edisi, beserta 823 baris bahan, takaran, porsi dan profil gizi.
- Proteksi nilai natrium kosong, pemilihan sumber, dan pengawetan; enam contoh dibatasi ke mode baca.
- Ganti foto Catat Makanan dengan unggahan pengguna; hero, palet, footer dan tiga foto lainnya tetap.
- Perbarui panduan, sumber, README, versi dan cache.

## v0.6.4-alpha17
- Hero baru: nasi campur hasil edit yang dipilih pengguna, foto sumber Kandhi Bharata / Pexels.
- Gambar memenuhi tinggi hero pada desktop, teks tetap di kiri; ponsel menampilkan teks di atas gambar.
- Kredit sumber dan keterangan penyuntingan AI pada overlay foto; seluruh empat foto kegiatan tetap asli dan tidak diubah.
- Pembaruan versi, cache dan dokumentasi. Tidak ada perubahan mesin gizi atau database.

## v0.6.3-alpha16
- Beranda penuh dengan navigasi atas, hero foto lokal, panel natrium harian, dan kisi kartu yang mengikuti konsep Arang Oranye.
- Memisahkan catatan kosong, angka tidak diketahui, dan kegagalan memuat penyimpanan.
- Mempertahankan foto, kredit, 12 modul, katalog, palet, logo, footer, dan Montserrat.
- Memperbarui README dan cache.

## v0.6.2-alpha15
- Palet #FF5001, #EFEFEF, #B3AEA8, #646368, #231F20 diterapkan pada kedua tema; warna ikon/logo diselaraskan tanpa mengubah bentuk.
- Hapus penjelasan teknis pemuatan foto dari beranda. Kredit dan lisensi ditampilkan di atas foto melalui hover, keyboard atau sentuhan.
- Empat deskripsi kegiatan diperpanjang dengan bahasa awam.
- Warna kartu modul konsisten dalam satu baris pada lebar konten responsif; tidak ada warna acak per tiga modul.
- PWA, README, pengujian dan dokumentasi diperbarui; katalog, foto, fungsi gizi dan penyimpanan tidak berubah.

## v0.6.1-alpha14
- Empat foto asli unggahan pengguna dioptimalkan ke WebP lokal dan tampil otomatis pada beranda.
- Atribusi, lisensi, fallback dan desain dipertahankan. Tidak menggunakan AI generatif.
- Cache PWA, README, versi dan tes foto diperbarui. Katalog, kalkulasi serta schema data tidak berubah.

## v0.6.0-alpha13
- Katalog 9.266 entri produk kemasan terpisah, pencarian nama/merek/kategori/barcode dan deteksi komposisi. Seluruh natrium produk tetap null.
- Integrasi pilihan produk dengan label, kalkulator, detektor dan pembanding A/B.
- Empat kartu beranda dengan foto nyata Wikimedia Commons opsional, atribusi dan fallback; unduhan foto lokal terblokir.
- README, panduan, cache dan tes diperbarui.

## v0.5.0-alpha12
- Integrasi draf perhitungan dari label, kalkulator, bahan/porsi dan resep ke rencana harian serta catatan makan.
- Alias Indonesia dan pencarian ejaan mirip terbatas; metadata katalog tetap asli.
- Saran takaran saji dan jumlah sajian dari teks label yang jelas.
- Konfirmasi kelengkapan konsumsi dan simulasi perubahan porsi; data tidak diketahui tidak dianggap nol.
- Pintasan kegiatan pada beranda, pembaruan panduan, README, cache dan tes.
- Palet, Montserrat, footer, 9.810 record, 12 modul dan schema penyimpanan tetap.

## v0.4.7-alpha11
- Perbaiki konflik warna teks dan latar pada kedua tema dengan pasangan semantik; pertahankan palet alpha10, gradasi, layout dan ilustrasi.
- Perbaiki kontras kartu hero, navigasi, formulir, hasil, peringatan, panduan, FAQ dan footer.
- Tambahkan bukti regresi kontras fixture Chromium. Cache dan versi diperbarui.

## v0.4.6-alpha10
- Revisi tema warna menggunakan palet unggahan: `#244855`, `#E64833`, `#874F41`, `#90AEAD`, `#FBE9D0`.
- Tombol menu kiri dibuat lebih seragam; warna acak per modul dihilangkan, penekanan hanya untuk status aktif.
- Tombol **Pengembang** di header dihapus; kredit pengembang tetap berada di footer kiri.
- Menambahkan gradasi ala referensi website Gizi serta ilustrasi latar bertema gizi pada hero, panduan, dan footer.
- Mode terang diperkuat agar tidak tampak datar, dengan panel, kartu, dan form yang lebih hidup.
- Memperbarui cache PWA, warna manifest, README, serta dokumentasi versi.

## v0.4.5-alpha9
- Navigasi kiri berupa tombol berikon; warna dan hierarki kartu mengikuti pendekatan screenshot Jurusan Gizi tanpa menyalin paletnya.
- Menulis ulang judul, label, bantuan, FAQ, dan 30 soal dengan bahasa yang lebih mudah dipahami.
- Panduan untuk masyarakat diperluas menjadi 15 bagian dan 75 langkah; petunjuk hosting tetap dipisahkan di README.
- Fitur bantuan AI dan pengelolaan data lanjutan dilipat sebagai bagian opsional; seluruh kontrol inti dipertahankan.
- Footer diperjelas dan cache PWA diperbarui.

## v0.4.4-alpha8
- Tipografi UI diganti menjadi Montserrat 400–800.
- Formulir dan tombol pilih file mewarisi font yang sama.
- Palet, tata letak, footer, katalog 9.810 record, dan fungsi inti dipertahankan.

## v0.4.3-alpha7
- 3.319 record Indonesia ditambahkan sebagai katalog telaah otomatis: TKPI, NutriSurvey, dan AndraFarm.
- Perbaikan namespace AndraFarm dan guard status kandidat.
- Filter sumber pada database serta label sumber pada kalkulator dan resep diperbarui.

## v0.4.2-alpha6
- Footer mengikuti struktur SANTAP dengan kredit dua pengembang.
- Satu paket root GitHub dengan README, katalog, panduan, FAQ, tes, dan dokumentasi.

## v0.4.1-alpha5
- Bundel referensi natrium dan pemuatan otomatis.
- Deduplikasi ID saat pencarian tanpa menghapus data lama.

## v0.4.0-alpha4
- Redesign awal UI/UX SARING.
- Penambahan rute `#guide` dan `#faq`.
- Penambahan footer, topbar baru, serta perluasan bank soal modul literasi.

## v1.0.0-rc3 (2026-12-11) - local harvested product review
- Professional-only optional staging importer for Gizipedia and NilaiGizi, with source filtering, confirmation-gated calculation, strict provenance/URL and null handling. Base catalogue/diary unchanged.
- Separate staging delivery; no scraped dataset in deployable application. 328 source records after deduplication; publication remains blocked by rights and scientific review.

## RC5 FULL reconstruction | 2026-12-14
- Assemble exact supplied RC2 parts and RC3/RC4/RC5 updates. Runtime unchanged. Correct stale RC4 cache expectation in C08 only. Add full assembly/rollback documentation. No functional regression or deployment claim.

## RC11 (2026-12-15) - Scientific & User Validation candidate
- Guard AI: mode 3/4/6 membersihkan semua angka gizi, basis dan takaran hasil AI; label 1/2/5 menolak angka gizi tanpa basis. Tidak mengubah kalkulator manual, prompt Copy, SANTAP, atau penyimpanan.
- 43 synthetic tests authored; RC10.2 37 pass/6 fail, RC11 43 pass. Review queue and separate local validation lab; expert/UAT/AI/rights gates remain open.

## RC11.1 (2026-12-15) - Nusantara Recipe Intelligence
- Katalog Dayak/Nusantara satu area; filter wilayah, pagination, local opt-in persistence and clear.
- Human-selected blank ingredient template; explicit basis/unit/porsi, no automatic nutrient or quantity transfer. Existing calculator, data, routes, CSS, personal AI and API-off preserved. Rights/domain/browser gates open.
