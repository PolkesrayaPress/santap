/* Konten bantuan pengguna, bukan petunjuk deployment. */
export const GUIDE = [
  {
    "route": "vision",
    "title": "01. Periksa label secara manual",
    "when": "Gunakan saat memegang bungkus makanan, botol minuman, bumbu, atau ingin memeriksa hidangan.",
    "steps": [
      "Pilih jenis makanan: makanan kemasan, minuman kemasan, makanan siap makan, bahan mentah, bumbu, atau resep lengkap. Pilihan ini menentukan cara aplikasi menangani angka natrium.",
      "Jika ada kemasan, baca langsung bagian Informasi Nilai Gizi dan komposisi. Pastikan angka natrium, satuan mg, dan dasar per sajian atau per 100 g/mL terlihat jelas.",
      "Isi nama makanan, natrium dalam mg dan dasar angkanya langsung dari label. Isi jumlah yang benar-benar dimakan serta daftar bahan yang terbaca. Biarkan angka yang tidak diketahui kosong.",
      "Jika ingin bantuan AI mandiri, buka petunjuk pada Periksa makanan, salin instruksi, unggah foto di AI pilihan Anda, lalu tempel satu objek JSON. Periksa hasilnya dengan label asli sebelum menghitung; nama kosong perlu diisi sendiri.",
      "Periksa nama produk, angka natrium, apakah angka tersebut per sajian atau per 100 g/mL, serta jumlah yang benar-benar akan dimakan. Isi kolom tambahan jika datanya tersedia. Jangan mengisi 0 jika angka tidak diketahui.",
      "Centang kotak konfirmasi setelah cocok dengan label, lalu tekan Hitung dan tampilkan hasil. Pilih Rencanakan sebelum makan untuk membawa jumlah natrium ke rencana harian, atau Siapkan catatan makan bila sudah dikonsumsi. Periksa kembali sebelum menyimpan. Gunakan Periksa natrium tersembunyi untuk membaca bahan. Untuk hidangan gunakan Hitung bahan dan porsi. Panel referensi BPOM 10/2026 menyediakan persen ALG natrium dan simulasi Nutri-Level khusus minuman; baca syarat dan konfirmasi label. Hasil tidak otomatis masuk catatan makan."
    ],
    "example": "Contoh label: 380 mg per sajian, satu bungkus berisi dua sajian. Jika Anda menghabiskan bungkus itu, isi jumlah 2 sajian. Hasilnya 760 mg natrium. Jika makan satu sajian, hasilnya 380 mg.",
    "note": "Foto hidangan tidak dapat memastikan kadar garam. Pada menu ini OCR dan gateway API dinonaktifkan. Bantuan AI mandiri opsional, dan hasilnya harus dicocokkan dengan label asli."
  },
  {
    "route": "hidden",
    "title": "02. Cari sumber natrium tersembunyi",
    "when": "Gunakan untuk mengenali garam dan bahan lain yang mungkin menambah natrium, termasuk pada makanan yang tidak terasa asin.",
    "steps": [
      "Baca bagian Komposisi pada bungkus. Salin atau ketik daftar bahan ke kotak yang disediakan. Tidak perlu menyalin seluruh informasi nilai gizi.",
      "Jika sebelumnya memakai NutriVision, gunakan tombol Periksa natrium tersembunyi untuk membawa daftar bahan ke sini.",
      "Tekan Cari sumber natrium. Perhatikan nama bahan yang muncul, seperti garam, MSG (micin), kecap, kaldu, natrium benzoat, atau kode bahan tambahan pangan.",
      "Buka label Informasi Nilai Gizi untuk mengetahui jumlah natrium total. Bandingkan dengan produk sejenis jika ingin memilih yang lebih rendah natrium."
    ],
    "example": "Komposisi: tepung, gula, garam, MSG, kecap. Aplikasi dapat mengenali beberapa sumber natrium, tetapi tidak dapat mengetahui berapa miligram dari masing-masing bahan.",
    "note": "Bahan yang terdeteksi tidak otomatis berarti berbahaya atau tinggi natrium. Jangan menambahkan natrium MSG lagi jika angka natrium total pada label sudah mencakup seluruh produk."
  },
  {
    "route": "calculator",
    "title": "03. Hitung natrium",
    "when": "Gunakan jika sudah memiliki angka natrium dari label, atau memilih bahan dari daftar pangan.",
    "steps": [
      "Pilih Masukkan sendiri jika memakai label. Bila ingin memakai referensi pangan, pilih nama makanan yang cocok pada daftar. Perhatikan apakah bahan mentah atau sudah dimasak.",
      "Isi angka natrium dalam mg. Untuk angka 380 mg per sajian, pilih Per sajian. Untuk 250 mg per 100 g, pilih Per 100 g. Jangan tertukar antara gram garam dan miligram natrium.",
      "Isi jumlah yang dimakan dan satuannya. Untuk angka per 100 g, gunakan Gram. Untuk angka per 100 mL, gunakan mL. Untuk angka per sajian, gunakan Sajian.",
      "Jika ingin menyimpan contoh berat, buka Porsi yang pernah ditimbang. Timbang bagian yang dimakan tanpa wadah atau bagian yang dibuang, isi nama dan kondisi pangan, konfirmasi dan simpan. Foto opsional. Untuk porsi berikutnya, pilih catatan dengan nama dan kondisi yang sama. Berat contoh hanya perkiraan sampai ditimbang kembali. Foto dan berat tidak menghasilkan angka natrium.",
      "Tulis sumber angka, misalnya label produk atau nama tabel pangan. Centang konfirmasi setelah memeriksa semuanya, lalu tekan Hitung.",
      "Baca hasil dalam mg natrium. Jika belum diketahui, jangan menambahkan angka rekaan. Isi nama makanan sebelum menghitung bila ingin membawa hasil ke Rencanakan sebelum makan atau Siapkan catatan makan. Bila jumlah atau sumber berubah, hitung dan konfirmasi ulang."
    ],
    "example": "Bahan berisi 500 mg natrium per 100 g. Anda menggunakan 50 g. Hasilnya 250 mg natrium.",
    "note": "Angka dari TKPI, NutriSurvey, dan AndraFarm yang masih perlu diperiksa tidak diisikan otomatis. Gunakan angka yang sudah Anda verifikasi sendiri."
  },
  {
    "route": "database",
    "title": "04. Cari dalam daftar pangan",
    "when": "Gunakan untuk mencari informasi natrium berbagai bahan, makanan, dan minuman.",
    "steps": [
      "Buka Daftar pangan. Tunggu hingga jumlah data bawaan selesai dimuat. SARING menyediakan 9.810 catatan referensi awal dan katalog pangan lokal Dayak. Di bagian Pangan lokal Kalimantan Tengah, ketik nama seperti kalakai, bajei atau segau dan pilih edisi buku. Gunakan pilihan kelengkapan untuk melihat entri yang sudah atau belum memiliki angka natrium. Buka Rujukan tambahan dari tabel TKPI untuk mencari angka berdasarkan nama atau kode pangan. Periksa apakah jenis dan bentuk bahan sesuai; angka rujukan tidak otomatis menjadi hasil perhitungan. Tidak perlu memasukkan database sendiri.",
      "Ketik nama pangan, misalnya nasi, ayam atau kecap. SARING juga mencari istilah bahasa Inggris yang terkait, seperti rice, chicken dan soy sauce. Jika tidak ada hasil, ejaan yang mirip dapat ditampilkan. Periksa jenis dan cara memasaknya sendiri; jangan menganggap hasil pencarian sebagai kecocokan otomatis.",
      "Gunakan pilihan Sumber untuk mempersempit pencarian. Nama yang sama dari sumber berbeda dapat menunjukkan jenis atau cara pengolahan yang berbeda.",
      "Baca angka natrium dan dasar nilainya, misalnya per 100 g. Baca juga nama sumber dan keterangan apakah angkanya masih perlu diperiksa. Jika tertulis Belum diketahui, jangan menganggapnya nol.",
      "Untuk menghitung porsi yang Anda makan, tekan Hitung bahan dan porsi. Jika pencarian kosong, coba nama yang lebih umum atau bahasa lain."
    ],
    "example": "Cari nasi di TKPI dan rice di USDA. Pilih jenis nasi yang benar-benar mendekati makanan Anda, bukan sekadar angka paling rendah.",
    "note": "Ini adalah daftar referensi, bukan hasil pemeriksaan laboratorium makanan Anda. Jumlah 9.810 mencakup data dari berbagai sumber, termasuk pangan yang mungkin sama. Untuk produk kemasan, tekan Cari produk kemasan, ketik nama atau barcode, atau pilih Foto barcode (opsional), baca dan cocokkan kodenya sebelum mencari. Buka detail lalu cocokkan dengan label asli. Angka natrium tidak tersedia di katalog produk. Fitur tambah data lanjutan hanya diperlukan oleh pengelola data."
  },
  {
    "route": "intelligence",
    "title": "04a. Hitung bahan dan porsi",
    "when": "Gunakan saat ingin menghitung hidangan atau bahan pangan sesuai jumlah yang akan dimakan.",
    "steps": [
      "Dari Daftar pangan tekan Hitung bahan dan porsi. Ketik nama bahan, pilih sumber bila perlu, dan baca hasil yang sesuai.",
      "Tentukan cara menghitung: Satu makanan atau hidangan utuh untuk satu referensi lengkap, atau Rincian bahan untuk menjumlahkan bahan satu per satu. Jangan menggunakan kedua cara sekaligus untuk hidangan yang sama.",
      "Tekan Pilih pangan pada hasil yang cocok. Masukkan berat atau jumlah yang akan dimakan. Jika sudah menimbang tanpa tulang, kulit atau bagian yang dibuang, pilih Berat bersih.",
      "Jika yang ditimbang masih termasuk bagian yang dibuang, pilih Berat kotor dan isi BDD (bagian yang dapat dimakan) berdasarkan sumber yang sesuai. Misalnya BDD 80% berarti hanya 80% berat yang dimakan. Jangan menerapkannya lagi pada berat bersih.",
      "Jika belum menimbang, pilih contoh ukuran porsi yang cocok, misalnya nasi putih 100, 200, atau 300 g. Ini hanya perkiraan. Konfirmasi setiap bahan sebelum melanjutkan.",
      "Jika memakai rincian bahan, masukkan semua bahan termasuk bumbu, saus dan kuah yang diminum. Centang kelengkapan hanya jika lengkap. Centang konfirmasi akhir dan tekan Hitung rencana. Bawa hasil ke rencana harian atau draf catatan melalui tombol yang tersedia; jika ada angka belum diketahui, isian jumlah tetap kosong."
    ],
    "example": "Ikan berat kotor 150 g, BDD 80%: berat bersih 120 g. Jika referensi menunjukkan 100 mg natrium per 100 g, hasil perkiraan 120 mg. Angka contoh ini bukan nilai ikan tertentu.",
    "note": "Jika ada bahan yang nilainya belum diketahui atau masih perlu pemeriksaan, aplikasi hanya menampilkan jumlah dari data yang tersedia. Total lengkap tidak dapat dipastikan."
  },
  {
    "route": "compare",
    "title": "05. Bandingkan makanan atau minuman",
    "when": "Gunakan saat memilih dua produk sejenis sebelum membeli.",
    "steps": [
      "Ambil dua produk sejenis, misalnya dua kecap atau dua minuman. Baca natrium dan takaran saji pada masing-masing label.",
      "Pilih dasar perbandingan yang sama, misalnya Per 100 g atau Per 100 mL. Pilih Per sajian hanya jika ukuran sajian kedua produk sama.",
      "Isi nama produk A dan B, angka natrium pada dasar yang sama, serta sumber angka masing-masing. Jika angka pada label berbeda dasarnya, gunakan Hitung natrium untuk menyamakannya terlebih dahulu.",
      "Centang pernyataan bahwa produk, satuan dan takarannya sebanding. Tekan Bandingkan untuk melihat produk dengan angka natrium lebih rendah dan selisihnya.",
      "Pertimbangkan juga jumlah yang akan dimakan, gula, lemak, dan kebutuhan lainnya sebelum memilih."
    ],
    "example": "Produk A 400 mg per 100 g dan produk B 250 mg per 100 g. Selisih 150 mg pada berat yang sama.",
    "note": "Natrium lebih rendah tidak otomatis berarti lebih sehat dalam segala hal. Jangan membandingkan satu bungkus dengan satu sajian tanpa menyamakan ukurannya."
  },
  {
    "route": "recipe",
    "title": "06. Kurangi garam dalam resep",
    "when": "Gunakan sebelum memasak untuk mencoba perubahan jumlah garam, kecap, saus, kaldu atau bahan lain.",
    "steps": [
      "Buka modul resep. Tekan Tambah bahan untuk setiap bahan yang mengandung natrium, termasuk bahan utama. Anda bisa memilih referensi atau mengisi angka dari label secara manual.",
      "Isi nama, jumlah natrium dan dasar angka, satuan, jumlah awal serta jumlah baru. Isi juga sumber angka. Jika bahan tidak diubah, isi jumlah awal dan jumlah baru sama.",
      "Pada baris bahan, Anda dapat menggunakan contoh porsi pribadi yang pernah ditimbang untuk jumlah baru dalam gram. Cocokkan nama dan cara olah; takaran awal dan angka natrium tidak berubah. Ini perkiraan untuk bahan baru, bukan penimbangan baru.",
      "Isi jumlah porsi awal. Jika berbeda, buka pengaturan opsional untuk mengisi jumlah porsi baru; jika kosong, jumlahnya sama dengan awal. Masukkan berat bersih masing-masing masakan siap santap jika sudah ditimbang untuk mendapatkan natrium per 100 g.",
      "Catat semua bahan tanpa menghitung ganda, periksa sumber, bentuk pangan, berat bersih, satuan dan porsi. Biarkan natrium yang belum diketahui kosong. Centang konfirmasi; simulasi mengasumsikan seluruh natrium bahan tetap dalam masakan dan porsi dibagi rata. Tekan Hitung perubahan.",
      "Bandingkan total resep, per porsi dan per 100 g siap santap secara terpisah. Total turun belum tentu per porsi turun. Baca rincian dan sumber; subtotal bukan total jika angka belum lengkap. Hanya hasil resep baru yang lengkap dan bukan contoh ilustratif dapat dibawa sebagai draf satu porsi ke rencana atau catatan makan. Tidak ada pencatatan otomatis. Tekan Resep baru untuk mulai dari isian kosong.",
      "Buka menu Resep Nusantara di beranda atau dari Masak lebih sehat. Cari nama masakan, bahan atau wilayah; pilih resep, periksa sumber dan halaman, lalu Gunakan bahan terpilih. Takaran, sumber angka, natrium dan porsi tetap kosong. Lengkapi semua bahan sebelum menghitung.",
      "Untuk latihan, pilih Contoh resep untuk memakai ilustrasi Bijak Garam, atau pilih Contoh resep khas Kalimantan Tengah. Baca bahan dan takaran dari buku, tekan Gunakan daftar bahan, lalu lengkapi sumber angka natrium, berat dan jumlah porsi. Anda juga dapat mencari resep berdasarkan nama bahan, misalnya kalakai. Jika tersedia, buka Rujukan natrium untuk diperiksa pada baris bahan, periksa nama serta bentuk pangan, lalu pilih sumber. Angka natrium tetap kosong sampai Anda mengisinya sendiri. Jika satuan berubah, isi ulang jumlah awal dan baru. Beberapa resep pengawetan atau pilihan bumbu tidak dapat dimuat langsung."
    ],
    "example": "Contoh bawaan: 2 g garam menjadi 1 g garam + 1 g MSG, bahan lain tetap 1.470 mg natrium. Total berubah dari 2.256 menjadi 1.986 mg untuk empat porsi, atau dari 564 menjadi sekitar 496,5 mg per porsi.",
    "note": "MSG tetap mengandung natrium. Ini simulasi angka, bukan bukti rasa masakan akan sama. Jangan mengurangi garam yang dipakai untuk pengawetan atau fermentasi tanpa prosedur yang telah teruji. Jangan otomatis mengganti garam dengan garam kalium; tanyakan tenaga kesehatan jika ingin menggunakannya."
  },
  {
    "route": "budget",
    "title": "07. Rencana natrium harian",
    "when": "Gunakan sebelum makan untuk melihat berapa banyak natrium yang mungkin sudah dan akan dikonsumsi hari ini.",
    "steps": [
      "Periksa Catatan makan hari ini. Jika belum mencatat semua makanan, tambahkan catatan yang diketahui terlebih dahulu.",
      "Isi jumlah natrium yang sudah dikonsumsi hari ini dalam mg. Angka dari catatan dapat muncul jika seluruh nilai yang dicatat diketahui, tetapi belum tentu seluruh makanan sudah tercatat. Centang pernyataan kelengkapan hanya jika semua konsumsi sebelum rencana sudah diperhitungkan. Isi nol hanya jika benar-benar belum mengonsumsi natrium.",
      "Isi natrium per sajian makanan berikutnya dan jumlah sajian yang direncanakan. Jika datang dari hasil sebelumnya, jumlah yang sudah dihitung akan terisi; gunakan 1 agar tidak dikalikan dua kali. Jika informasi berasal dari per 100 g, hitung dahulu sesuai porsi.",
      "Tekan Hitung rencana. Perhatikan tambahan natrium, subtotal yang diketahui, dan perkiraan total serta selisih terhadap acuan hanya bila data lengkap. Lihat juga simulasi jika porsi dikurangi menjadi separuh atau dikurangi seperempat. Ini pilihan edukatif, bukan target pribadi.",
      "Jika mendekati atau melebihi acuan, pertimbangkan porsi lain atau bandingkan makanan sejenis. Jika ada angka yang tidak diketahui, jangan mengisi nol untuk membuat total terlihat lebih kecil.",
      "Pada bagian Susun menu harian, pilih tanggal dan cari pangan atau resep dari buku atau daftar pangan. Salin nama dan sumber, kemudian isi sendiri angka yang sudah diperiksa, dasar nilai serta jumlah. Pilih waktu makan dan kelompok pangan, centang konfirmasi lalu simpan. Gunakan Edit atau Hapus jika rencana berubah.",
      "Periksa subtotal setiap waktu makan dan total sehari. Centang kelengkapan hanya jika seluruh makanan, minuman dan bumbu sudah masuk tanpa penghitungan ganda. Rencana bukan konsumsi aktual; gunakan Catatan makan hanya setelah benar-benar makan. Cadangkan rencana sebelum memperbarui aplikasi.",
      "Buka AKG Intelligence untuk melihat angka natrium, kalium dan klor pada kelompok umur dan jenis kelamin di Permenkes 28/2019. Tambahan hamil dan menyusui ditampilkan terpisah. Angka kelompok bukan batas maksimum atau target pribadi; tidak mengubah acuan WHO pada kalkulator."
    ],
    "example": "Sudah tercatat 850 mg, rencana makan satu sajian berisi 760 mg. Perkiraan total 1.610 mg, selisih 390 mg terhadap acuan 2.000 mg.",
    "note": "WHO menganjurkan kurang dari 2.000 mg natrium per hari untuk dewasa. Ini bukan jatah yang wajib dihabiskan dan bukan target pribadi bagi anak atau orang dengan kondisi medis tertentu."
  },
  {
    "route": "umami",
    "title": "08. Pilih bumbu dan rempah",
    "when": "Gunakan jika ingin mempertahankan cita rasa sambil mencoba mengurangi garam.",
    "steps": [
      "Buka menu Bumbu dan rempah, lalu ketik bahan seperti garam, kecap, MSG atau bawang pada kotak pencarian.",
      "Baca ide yang cocok dengan masakan Anda. Pilih perubahan kecil yang realistis, misalnya mengukur kecap dengan sendok atau memakai bawang dan rempah untuk memperkuat aroma.",
      "Periksa label bumbu kemasan sebelum menggunakannya. Dua bumbu yang terlihat serupa belum tentu mengandung natrium sama.",
      "Gunakan menu Kurangi garam dalam resep untuk melihat perkiraan perubahan angka sebelum menerapkannya."
    ],
    "example": "Kurangi sedikit kecap pada tumisan dan tambahkan bawang, lada atau jeruk sesuai jenis masakan. Hitung perubahan berdasarkan angka natrium yang diketahui.",
    "note": "Alternatif rempah bukan jaminan penurunan natrium tertentu. MSG tetap dihitung dan garam pengganti berkalium tidak dianjurkan secara otomatis."
  },
  {
    "route": "diary",
    "title": "09. Catat makanan harian",
    "when": "Gunakan setelah makan atau minum untuk mengingat jumlah natrium yang sudah dikonsumsi.",
    "steps": [
      "Pilih tanggal konsumsi dan tulis nama makanan atau minuman. Tulis jumlah natrium dalam mg yang benar-benar dimakan, bukan jumlah untuk seluruh kemasan jika hanya makan sebagian.",
      "Isi sumber angka, misalnya label atau hasil hitung. Jika angka tidak tersedia, biarkan kosong agar catatan tidak dianggap nol.",
      "Tekan Simpan catatan setelah makanan benar-benar dikonsumsi. Jika membuka dari tombol Siapkan catatan makan, nama, jumlah dan sumber sudah dibawa sebagai draf. Periksa jumlah sebenarnya, centang konfirmasi, lalu tekan Simpan catatan. Draf tidak langsung tersimpan.",
      "Pada Riwayat, pilih tanggal untuk melihat jumlah yang tercatat dan daftar makanannya. Jangan menganggap hari tanpa catatan berarti tidak mengonsumsi natrium.",
      "Jika salah memasukkan catatan, hapus catatan yang salah dengan konfirmasi, lalu masukkan yang benar. Simpan cadangan secara berkala. Gunakan satu tab. Jika data berubah di tab lain, salin isian yang belum tersimpan, muat ulang, lalu periksa kembali. Pada Tren natrium tercatat, pilih 7 atau 30 hari. Subtotal aktual dan rencana terpisah; hari kosong dan angka belum diketahui bukan nol."
    ],
    "example": "Setelah minum satu sajian produk dengan natrium 80 mg, tulis nama minuman, 80 mg, dan sumber label. Hindari mencatat lagi jika sudah disimpan dari NutriVision.",
    "note": "Catatan hanya disimpan di browser yang dipakai dan bukan rekam medis. Data dapat hilang jika data situs dihapus."
  },
  {
    "route": "literacy",
    "title": "10. Belajar dan kuis gizi",
    "when": "Gunakan sendiri, bersama keluarga, atau saat kegiatan edukasi untuk mengetahui pemahaman tentang natrium.",
    "steps": [
      "Baca setiap pernyataan. Pilih Benar atau Salah sesuai pemahaman Anda. Ada 30 soal; jangan melewatkan pertanyaan.",
      "Tekan Periksa jawaban setelah semuanya diisi. Baca skor, nomor yang tepat dan penjelasan untuk setiap nomor yang perlu diperbaiki.",
      "Jika ada jawaban salah, pahami alasannya dan ulangi latihan. Jangan sekadar menghafal jawaban.",
      "Di bagian Ceritakan kembali, tulis dengan kata-kata sendiri dua tindakan yang akan Anda lakukan sebelum membeli atau memasak. Tekan Tampilkan panduan refleksi dan cocokkan jawaban dengan saran yang diberikan.",
      "Untuk kegiatan edukasi, catat skor sebelum dan sesudah belajar secara manual pada menu Evaluasi edukasi. Kuis tidak otomatis menyimpan nilai peserta ke menu tersebut."
    ],
    "example": "Jika menjawab 24 dari 30 soal dengan benar, nilai skala 0–100 adalah 24 ÷ 30 × 100 = 80. Gunakan nilai ini bila diperlukan untuk rekap.",
    "note": "Kuis merupakan latihan edukasi, bukan alat diagnosis atau instrumen penelitian yang telah diuji validitasnya."
  },
  {
    "route": "family",
    "title": "11. Kebiasaan sehat keluarga",
    "when": "Gunakan untuk memilih perubahan sederhana yang dapat dilakukan bersama di rumah.",
    "steps": [
      "Pilih satu kebiasaan yang ingin diperbaiki. Tulis tindakan yang jelas, misalnya mengukur kecap sebelum memasak, membaca label sebelum membeli, atau menyiapkan rempah agar tidak menambah garam tanpa takaran.",
      "Tekan Tambah target. Bahas dengan keluarga kapan dan bagaimana tindakan tersebut akan dilakukan.",
      "Setelah benar-benar terlaksana, centang target. Jika belum, biarkan belum dicentang. Anda bisa melihat jumlah target yang telah diselesaikan.",
      "Hapus target yang tidak lagi relevan setelah konfirmasi. Tambah target berikutnya secara bertahap. Buka Tantangan Bijak Garam 30 Hari, mulai pada hari ini, lalu tandai kegiatan hanya setelah benar-benar dilakukan. Hari terlewat tidak perlu diisi ulang. Cadangkan kemajuan sebelum pembaruan."
    ],
    "example": "Minggu ini: ukur kecap setiap membuat tumisan; bandingkan natrium dua jenis mi instan saat belanja.",
    "note": "Tidak perlu menuliskan nama, penyakit, atau kondisi kesehatan anggota keluarga. Daftar ini adalah pengingat kebiasaan, bukan pemantauan klinis."
  },
  {
    "route": "research",
    "title": "12. Evaluasi edukasi (untuk pendamping belajar)",
    "when": "Gunakan jika sedang mengadakan kelas gizi, penyuluhan atau kegiatan belajar bersama. Pengguna biasa boleh melewatkan menu ini.",
    "steps": [
      "Siapkan kode acak peserta, misalnya P001. Jangan memasukkan nama, alamat, NIK, nomor telepon atau kondisi medis.",
      "Lakukan kuis sebelum edukasi (tes awal) dan setelah edukasi (tes akhir). Hitung masing-masing nilai pada skala 0–100.",
      "Masukkan kode peserta, skor tes awal dan skor tes akhir. Centang pernyataan tidak memasukkan identitas, lalu tekan Simpan skor.",
      "Periksa jumlah peserta dan rata-rata nilai awal serta akhir. Jika kode sudah ada atau nilai keliru, hapus entri yang salah dengan konfirmasi sebelum menambah kembali.",
      "Tekan Unduh CSV untuk membuka rekap di aplikasi spreadsheet, atau Unduh JSON untuk data berformat khusus. Simpan file di tempat aman."
    ],
    "example": "P001: tes awal 60, tes akhir 80. Rekap menampilkan perubahan skor tersebut. Untuk beberapa peserta, aplikasi menghitung rata-rata masing-masing tes.",
    "note": "Perubahan skor tidak otomatis membuktikan dampak terhadap kesehatan. Gunakan instrumen dan metode penelitian yang sudah ditelaah bila ingin membuat kesimpulan ilmiah."
  },
  {
    "route": "about",
    "title": "Simpan dan pulihkan catatan",
    "when": "Gunakan sebelum mengganti ponsel, browser, atau memperbarui aplikasi.",
    "steps": [
      "Buka Sumber, privasi dan cadangan. Tekan Unduh cadangan data untuk menyimpan file catatan Anda.",
      "Simpan file di perangkat atau tempat yang aman. Cadangan berisi catatan, target keluarga, nilai evaluasi serta data tambahan Anda; file tidak otomatis dienkripsi.",
      "Jika ingin memindahkan catatan ke perangkat lain, buka SARING pada perangkat baru, pilih file cadangan, baca peringatan, lalu centang pernyataan dan tekan Pulihkan cadangan.",
      "Pastikan memang ingin mengganti semua catatan di perangkat tujuan sebelum menyetujui pemulihan. Buka kembali catatan untuk memeriksa hasil.",
      "Jangan menekan Hapus seluruh data lokal kecuali benar-benar ingin menghapus catatan. Siapkan cadangan sebelum menghapus."
    ],
    "example": "Memindahkan catatan dari laptop ke ponsel: unduh cadangan dari laptop, pindahkan file secara aman, lalu pulihkan pada ponsel.",
    "note": "Daftar pangan bawaan tidak perlu dipindahkan. Data catatan tidak tersinkron otomatis antarperangkat."
  },
  {
    "route": "faq",
    "title": "Jika mengalami masalah",
    "when": "Baca langkah ini jika aplikasi tidak tampil atau hasil tidak sesuai harapan.",
    "steps": [
      "Daftar pangan belum lengkap: pastikan koneksi internet tersedia, muat ulang halaman, dan tunggu jumlah data selesai dimuat. Jika masih gagal, hubungi pengelola.",
      "Jika label tidak terbaca, jangan menebak angkanya. Biarkan kosong atau cari sumber angka yang dapat diperiksa.",
      "Hasil perhitungan tidak masuk akal: periksa satuan mg atau g, dasar nilai (per sajian atau per 100 g/mL), jumlah yang dimakan, dan apakah ada bahan dihitung dua kali.",
      "Warna atau tampilan lama: tutup seluruh tab SARING dan buka kembali setelah tersambung internet. Jika aplikasi masih memakai versi lama, mintalah bantuan pengelola. Jangan hapus data situs sebelum mengunduh cadangan.",
      "Catatan tidak terlihat di perangkat baru: pulihkan cadangan dari perangkat lama. Jika tidak memiliki cadangan, catatan lama mungkin tidak dapat dipulihkan."
    ],
    "example": "Bila label 380 mg per sajian terbaca sebagai 380 g, jangan langsung menekan Hitung. Perbaiki satuannya berdasarkan kemasan.",
    "note": "Jika Anda memiliki keluhan kesehatan atau membutuhkan target natrium pribadi, konsultasikan dengan tenaga kesehatan. SARING hanya alat bantu edukasi."
  }
];
export const FAQ = [
  [
    "Apa kegunaan SARING?",
    "SARING adalah Sistem Analisis dan Rekomendasi Interaktif tentang Natrium dan Garam. Aplikasi ini membantu Anda mengenali natrium pada makanan dan minuman, menghitung porsi, membandingkan produk dan mencoba mengurangi garam dalam masakan. SARING tidak memberikan diagnosis atau pengobatan."
  ],
  [
    "Apa bedanya garam dan natrium?",
    "Natrium adalah mineral yang terdapat pada garam dapur dan juga bahan pangan lain. Sekitar 5 gram garam setara 2.000 mg natrium. WHO menganjurkan orang dewasa mengonsumsi kurang dari angka natrium tersebut per hari dari semua sumber. Kebutuhan pribadi dapat berbeda."
  ],
  [
    "Apakah SARING gratis dan perlu akun?",
    "SARING gratis dan tidak memerlukan akun untuk fungsi dasar. Jika memilih layanan AI lain, biaya dan aturan layanan tersebut mengikuti penyedianya."
  ],
  [
    "Bisakah foto makanan menunjukkan kadar garam secara pasti?",
    "Tidak. Foto dapat membantu membaca label dan mengenali bahan, tetapi jumlah garam, bumbu dan porsi sering tidak terlihat. Gunakan angka label, berat yang diketahui, atau resep yang sesuai."
  ],
  [
    "Bagaimana jika foto label tidak terbaca?",
    "Ambil foto dengan pencahayaan yang baik atau ketik informasi natrium dan komposisi sendiri. Pembacaan foto otomatis belum tersedia pada semua perangkat."
  ],
  [
    "Haruskah saya membuka NutriBestie atau SANTAP?",
    "Tidak. SARING mandiri. Menu Periksa makanan menggunakan isian manual dari label asli. OCR dan gateway API dinonaktifkan pada menu ini. Impor JSON dari AI pilihan pengguna tersedia sebagai draf dan tidak membutuhkan API key."
  ],
  [
    "Apakah saya perlu memasukkan database sendiri?",
    "Tidak. Ada 9.810 catatan pangan bawaan yang dimuat otomatis. Anda dapat langsung mencari makanan. Daftar produk kemasan tambahan memuat 9.266 entri yang dapat dicari dengan nama, merek atau barcode. Angka natriumnya belum tersedia; periksa label sendiri."
  ],
  [
    "Mengapa ada nama pangan yang sama dengan angka berbeda?",
    "Sumber, jenis pangan, cara memasak dan metode pengukuran dapat berbeda. Pilih yang paling sesuai dengan makanan Anda. Jangan merata-ratakan angka atau memilih yang paling rendah tanpa alasan."
  ],
  [
    "Apa arti angka masih perlu diperiksa?",
    "Data TKPI, NutriSurvey dan AndraFarm memerlukan pemeriksaan lanjutan. Anda dapat melihat angkanya sebagai referensi, tetapi SARING tidak memasukkannya otomatis ke perhitungan."
  ],
  [
    "Apa arti Belum diketahui?",
    "Angka natrium belum tersedia atau belum dapat dipastikan. Ini tidak sama dengan nol. Jika salah satu bahan belum diketahui, total natrium hidangan tidak bisa dipastikan."
  ],
  [
    "Apakah bahan yang mengandung MSG pasti berbahaya?",
    "Tidak. Adanya MSG menunjukkan salah satu sumber natrium, bukan berarti produk pasti tinggi natrium. Periksa natrium total pada label dan jumlah yang dikonsumsi."
  ],
  [
    "Apakah dua produk boleh dibandingkan langsung?",
    "Boleh jika jenis dan dasar nilainya sama. Misalnya dua angka per 100 g, atau dua sajian dengan berat yang sama. Gunakan kalkulator untuk menyamakan dasar perbandingan."
  ],
  [
    "Bagaimana dengan bagian makanan yang dibuang?",
    "Jika berat sudah bersih, gunakan langsung. Jika masih ada tulang, kulit atau bagian yang dibuang, gunakan persentase bagian yang dapat dimakan (BDD) dari sumber yang cocok."
  ],
  [
    "Apakah target 2.000 mg berlaku bagi semua orang?",
    "Tidak. Itu acuan umum untuk orang dewasa. Anak dan orang dengan kondisi medis tertentu memerlukan arahan tenaga kesehatan. Jangan menganggap angka ini sebagai resep diet pribadi."
  ],
  [
    "Apakah data saya dikirim ke server?",
    "Catatan dan data tambahan disimpan di browser perangkat, bukan dikirim ke server SARING. Jika Anda sendiri mengunggah foto ke layanan AI lain, berlaku aturan privasi layanan itu."
  ],
  [
    "Bisakah dipakai tanpa internet?",
    "Sebagian fungsi dirancang untuk digunakan tanpa internet setelah semua file aplikasi tersimpan di perangkat. Kunjungan pertama memerlukan internet. Bantuan AI luar dan font Montserrat mungkin memerlukan koneksi. Foto atlas hanya dapat tersedia offline setelah berhasil dimuat dan tersimpan; kemampuan offline native kandidat ini masih perlu diuji."
  ],
  [
    "Apakah catatan otomatis muncul di ponsel lain?",
    "Tidak. Unduh cadangan pada perangkat lama, lalu pulihkan pada perangkat baru. Pemulihan mengganti data lokal yang ada; baca konfirmasi sebelum melanjutkan."
  ],
  [
    "Bagaimana mencatat skor kegiatan edukasi?",
    "Gunakan kode acak peserta, nilai tes awal dan tes akhir pada skala 0–100. Jangan memasukkan identitas pribadi. Hasil dapat diunduh melalui menu Evaluasi edukasi."
  ],
  [
    "Bagaimana jika saya mempunyai kondisi kesehatan tertentu?",
    "Gunakan SARING untuk memahami informasi pangan, bukan menentukan pengobatan atau target diet sendiri. Tanyakan kebutuhan pribadi kepada ahli gizi atau tenaga kesehatan."
  ],
  [
    "Bagaimana menemukan informasi pengembang?",
    "Pilih tombol Pengembang di bagian atas atau gulir ke bagian bawah halaman. Di sana tersedia penafian, kredit pengembang, tautan modul dan informasi pendukung."
  ]
];
