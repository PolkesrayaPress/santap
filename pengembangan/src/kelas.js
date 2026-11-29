/* ===== Materi Kelas Pengasuh (draf, perlu ditinjau tenaga kesehatan) =====
   Format soal: [pertanyaan, [pilihan], indeks jawaban benar, penjelasan]. Lulus bila minimal 8 dari 10 benar. */
const MODS=[
 {id:'m1',t:'Kenali tanda stroke: SeGeRa Ke RS',b:`
<h3>Apa itu stroke</h3>
<p>Stroke terjadi ketika aliran darah ke sebagian otak tiba-tiba terganggu, karena pembuluh darah tersumbat atau pecah. Bagian otak yang tidak mendapat darah bisa rusak. Orang yang pernah stroke bisa mengalami stroke lagi, jadi keluarga perlu siaga.</p>
<h3>Tanda bahaya: SeGeRa Ke RS</h3>
<p>Kementerian Kesehatan memakai singkatan <b>SeGeRa Ke RS</b>. Tandanya muncul <b>tiba-tiba</b>:</p>
<ul><li><b>Se</b>nyum tidak simetris (wajah mencong), atau tiba-tiba tersedak dan sulit menelan</li><li><b>Ge</b>rak separuh tubuh melemah</li><li>Bica<b>ra</b> pelo atau sulit dipahami</li><li><b>Ke</b>bas atau kesemutan separuh tubuh</li><li><b>R</b>abun pada satu mata</li><li><b>S</b>akit kepala hebat atau pusing berputar mendadak</li></ul>
<h3>Yang dilakukan</h3>
<ol><li>Segera bawa ke rumah sakit (IGD) atau hubungi <b>119</b>.</li><li><b>Catat jam</b> pertama kali tanda muncul, atau jam terakhir pasien terlihat baik. Dokter membutuhkan informasi ini.</li><li>Bawa daftar obat yang sedang diminum.</li><li>Bila tanda hilang sendiri dalam beberapa menit, <b>tetap segera ke rumah sakit</b>. Itu tetap peringatan serius.</li></ol>
<h3>Yang jangan dilakukan</h3>
<ul><li>Jangan memberi makan, minum, atau obat lewat mulut. Kemampuan menelan bisa ikut terganggu sehingga pasien bisa tersedak.</li><li>Jangan menusuk jari atau telinga, dan jangan membawa ke pengobatan lain dulu. Semua itu menunda pertolongan.</li><li>Jangan menunggu sampai besok.</li></ul>
<h3>Mencegah stroke berulang</h3>
<p>Ikuti jadwal kontrol, minum obat sesuai resep dokter, periksa tekanan darah dan gula darah sesuai anjuran, hindari rokok, dan jalankan rencana makan dari ahli gizi.</p>`,
 q:[
  ['Ayah tiba-tiba bicara pelo dan tangan kanannya lemas. Apa yang Anda lakukan?',['Menunggu sampai besok pagi','Menusuk ujung jari','Memberi minum air hangat','Segera ke IGD atau hubungi 119'],3,'Tanda stroke mendadak harus segera ditangani di rumah sakit.'],
  ['Apa arti "Se" pada SeGeRa Ke RS?',['Sesak napas','Senyum tidak simetris','Sering lapar','Sendawa'],1,'Se berarti senyum tidak simetris atau wajah mencong.'],
  ['Apa arti "Ge" pada SeGeRa Ke RS?',['Gelisah malam hari','Gatal di kulit','Gerak separuh tubuh melemah tiba-tiba','Gigi sakit'],2,'Ge berarti gerak separuh tubuh melemah secara tiba-tiba.'],
  ['Apa arti "Ra" pada SeGeRa Ke RS?',['Bicara pelo atau sulit dipahami','Rambut rontok','Rasa haus','Ramai di telinga'],0,'Ra berarti bicara pelo atau sulit dipahami.'],
  ['Wajah ibu mencong, tetapi 10 menit kemudian kembali normal. Apa yang tepat?',['Tidak perlu ke mana-mana karena sudah normal','Tetap segera ke rumah sakit','Tunggu sampai kontrol bulan depan','Beri jamu'],1,'Gejala yang hilang sendiri tetap peringatan serius dan perlu diperiksa segera.'],
  ['Saat tanda stroke muncul, bolehkah pasien diberi minum atau obat lewat mulut?',['Boleh, agar tenang','Boleh, asal sedikit','Tidak, karena menelan bisa terganggu dan pasien bisa tersedak','Boleh bila pasien meminta'],2,'Kemampuan menelan bisa terganggu saat stroke, jadi jangan beri apa pun lewat mulut.'],
  ['Menusuk jari pasien saat stroke...',['Mempercepat kesembuhan','Termasuk pertolongan pertama yang benar','Hanya mitos dan menunda pertolongan','Wajib dilakukan sebelum ke rumah sakit'],2,'Menusuk jari tidak menolong dan membuang waktu.'],
  ['Informasi apa yang penting dicatat untuk dokter di IGD?',['Merek sabun yang dipakai','Jam pertama tanda muncul atau jam terakhir pasien terlihat baik','Warna baju pasien','Nama tetangga'],1,'Waktu mulai gejala membantu dokter menentukan pengobatan.'],
  ['Mana yang membantu mencegah stroke berulang?',['Berhenti minum obat bila merasa sehat','Minum obat sesuai resep dan memeriksa tekanan darah sesuai anjuran','Makan sangat asin agar bertenaga','Tidak perlu kontrol'],1,'Obat dan tekanan darah yang terkontrol membantu mencegah stroke berulang.'],
  ['Nomor darurat yang bisa dihubungi di Indonesia adalah...',['112','119','911','100'],1,'Layanan gawat darurat kesehatan dapat dihubungi di 119.']]},
 {id:'m2',t:'Posisi aman saat makan dan minum',b:`
<h3>Sebelum makan</h3>
<ul><li>Pastikan pasien <b>sadar penuh</b> dan tidak mengantuk berat. Bila mengantuk, tunda dulu.</li><li>Dudukkan pasien <b>setegak mungkin</b>, di kursi atau dengan sandaran tempat tidur dinaikkan. Jangan memberi makan sambil berbaring.</li><li>Pasang gigi palsu dan kacamata bila biasa dipakai.</li><li>Siapkan makanan dan minuman sesuai <b>level IDDSI</b> dari rencana, lalu uji teksturnya.</li><li>Kurangi gangguan: matikan TV, jangan terlalu banyak orang mengajak bicara.</li></ul>
<h3>Saat makan</h3>
<ul><li>Duduklah <b>sejajar mata pasien</b>, jangan berdiri dan menyuapi dari atas. Posisi dari atas membuat kepala pasien mendongak, sehingga lebih mudah tersedak.</li><li>Beri <b>suapan kecil</b> dan pelan. Tunggu sampai suapan benar-benar ditelan sebelum suapan berikutnya.</li><li>Ikuti teknik yang diajarkan terapis, misalnya posisi kepala atau sisi mulut tempat meletakkan makanan.</li><li>Jangan memakai sedotan kecuali dianjurkan tenaga kesehatan.</li><li>Ajak bicara setelah pasien menelan, bukan saat mengunyah.</li><li>Bila pasien batuk berulang atau suaranya menjadi basah, <b>hentikan dulu</b>, catat, dan sampaikan ke tenaga kesehatan.</li></ul>
<h3>Setelah makan</h3>
<ul><li>Biarkan pasien tetap duduk tegak beberapa saat.</li><li>Periksa sisa makanan di pipi, terutama di sisi yang lemah, lalu bersihkan mulut.</li><li>Catat sisa makan di halaman Hari ini.</li></ul>`,
 q:[
  ['Posisi terbaik saat pasien makan adalah...',['Berbaring telentang','Duduk setegak mungkin','Miring ke sisi yang lemah','Bebas, yang penting kenyang'],1,'Duduk tegak membantu makanan masuk ke saluran yang benar.'],
  ['Pasien sangat mengantuk saat jam makan. Sebaiknya...',['Tetap disuapi cepat-cepat','Ditunda sampai sadar penuh, dan disampaikan ke tenaga kesehatan bila sering terjadi','Diberi minum saja','Dipaksa makan'],1,'Makan saat mengantuk berat meningkatkan risiko tersedak.'],
  ['Ukuran suapan yang dianjurkan adalah...',['Sebesar mungkin agar cepat selesai','Kecil dan pelan','Sesuka pasien','Dua suapan sekaligus'],1,'Suapan kecil lebih mudah dikendalikan saat menelan.'],
  ['Kapan suapan berikutnya diberikan?',['Segera, tanpa menunggu','Setelah suapan sebelumnya benar-benar ditelan','Setiap 5 detik','Saat pasien membuka mulut untuk bicara'],1,'Menunggu sampai tertelan mencegah makanan menumpuk di mulut.'],
  ['Bagaimana posisi pengasuh saat menyuapi?',['Berdiri di samping, menyuapi dari atas','Duduk sejajar mata pasien','Di belakang pasien','Tidak penting'],1,'Menyuapi dari atas membuat kepala pasien mendongak dan lebih mudah tersedak.'],
  ['Setelah makan selesai, sebaiknya pasien...',['Langsung dibaringkan','Tetap duduk tegak beberapa saat','Diajak tidur','Diberi minum banyak sekaligus'],1,'Duduk tegak setelah makan membantu mencegah makanan naik kembali.'],
  ['Mengapa perlu memeriksa pipi di sisi yang lemah setelah makan?',['Tidak perlu','Sisa makanan sering tertinggal di sisi yang lemah tanpa disadari pasien','Agar pasien tersenyum','Untuk mengukur suhu'],1,'Sisa makanan yang tertinggal bisa tertelan masuk ke saluran napas.'],
  ['Saat makan, TV menyala keras dan banyak orang mengajak pasien bicara. Sebaiknya...',['Biarkan agar ramai','Kurangi gangguan supaya pasien fokus menelan','Tambah suara TV','Ajak bicara lebih sering'],1,'Pasien perlu fokus menelan dengan aman.'],
  ['Pasien batuk berulang setiap kali disuapi. Apa yang dilakukan?',['Teruskan lebih cepat','Hentikan dulu, catat, dan sampaikan ke tenaga kesehatan','Beri minum lebih banyak','Abaikan'],1,'Batuk berulang bisa tanda makanan masuk ke saluran napas.'],
  ['Bolehkah memakai sedotan?',['Selalu lebih aman','Hanya bila dianjurkan tenaga kesehatan','Wajib untuk semua pasien','Boleh untuk minuman panas'],1,'Sedotan bisa membuat cairan masuk terlalu cepat bagi sebagian pasien.']]},
 {id:'m3',t:'Tekstur IDDSI dan cara mengujinya',b:`
<h3>Apa itu IDDSI</h3>
<p>IDDSI adalah kerangka internasional untuk menamai tekstur makanan (level 3 sampai 7) dan kekentalan minuman (level 0 sampai 4), supaya pasien, keluarga, dan tenaga kesehatan memakai istilah yang sama. <b>Level ditentukan tenaga kesehatan</b> setelah menilai kemampuan menelan, bukan oleh keluarga atau aplikasi.</p>
<h3>Makanan</h3>
<ul><li><b>Level 3 Cair kental:</b> bisa diminum dari gelas atau dengan sendok, licin tanpa gumpalan. Uji garpu: menetes perlahan di sela garpu.</li><li><b>Level 4 Lumat:</b> halus tanpa gumpalan, tidak perlu dikunyah. Uji sendok miring: jatuh utuh dan hanya sedikit tersisa.</li><li><b>Level 5 Cincang lembap:</b> potongan sangat kecil dan lembap. Untuk dewasa cukup kecil untuk lolos di sela garpu (sekitar 4 mm).</li><li><b>Level 6 Lunak potong kecil:</b> lunak dan lembap, potongan sekitar 1,5 cm. Uji tekan garpu: hancur saat ditekan sampai kuku ibu jari memutih.</li><li><b>Level 7:</b> makanan biasa yang mudah dikunyah, sesuai arahan.</li></ul>
<h3>Minuman</h3>
<p>Level 0 encer seperti air, level 1 sedikit kental, level 2 agak kental, level 3 kental sedang, level 4 sangat kental. Kekentalan minuman diuji dengan uji alir memakai alat suntik sesuai panduan IDDSI. Minta tenaga kesehatan mengajarkannya.</p>
<h3>Hal yang sering keliru</h3>
<ul><li>Uji tekstur <b>pada suhu saat disajikan</b>. Kekentalan berubah ketika dingin atau panas, dan minuman yang dikentalkan bisa berubah setelah didiamkan.</li><li><b>Makanan dua tekstur</b>, misalnya sup encer berisi potongan, berisiko karena cairan dan potongan bergerak berbeda di mulut.</li><li>Es krim, es batu, dan agar-agar bisa <b>mencair menjadi encer</b> di mulut. Tanyakan dulu bila pasien memakai minuman kental.</li><li>Makanan keras, lengket, berserat, berkulit, atau renyah biasanya tidak cocok untuk level rendah.</li><li><b>Pengental</b> minuman dipakai sesuai takaran di kemasan dan arahan tenaga kesehatan.</li><li>Pasien terlihat membaik? Jangan menaikkan level sendiri. Tanyakan pada kontrol.</li></ul>`,
 q:[
  ['Siapa yang menentukan level IDDSI pasien?',['Pengasuh','Tetangga yang pernah merawat','Tenaga kesehatan yang menilai kemampuan menelan','Aplikasi ini'],2,'Aplikasi hanya mencatat; penentuan level adalah wewenang tenaga kesehatan.'],
  ['Kapan tekstur makanan sebaiknya diuji?',['Saat masih panas di panci','Pada suhu saat benar-benar disajikan','Sehari sebelumnya','Tidak perlu diuji'],1,'Kekentalan berubah ketika makanan dingin atau panas.'],
  ['Uji yang dipakai untuk makanan level 4 (lumat) adalah...',['Uji sendok miring','Uji gigit','Uji timbang','Uji cium'],0,'Makanan level 4 jatuh utuh dari sendok miring dan hanya sedikit tersisa.'],
  ['Potongan makanan level 5 (cincang lembap) untuk dewasa sebaiknya...',['Sebesar ibu jari','Cukup kecil untuk lolos di sela garpu, sekitar 4 mm','Utuh tanpa dipotong','Sebesar telur'],1,'Ukuran sekitar 4 mm sesuai kerangka IDDSI untuk dewasa.'],
  ['Potongan makanan level 6 (lunak potong kecil) untuk dewasa sekitar...',['1,5 cm','5 cm','Utuh','Sebesar kepalan'],0,'Level 6 dipotong sekitar 1,5 cm dan harus lunak.'],
  ['Sup encer berisi potongan sayur untuk pasien level 5. Bagaimana?',['Pasti aman','Berisiko karena ada dua tekstur berbeda; tanyakan ke tenaga kesehatan','Lebih aman dari bubur','Tidak ada bedanya'],1,'Cairan encer dan potongan bergerak berbeda di mulut sehingga mudah tersedak.'],
  ['Pasien memakai minuman kental level 2. Bolehkah diberi es krim?',['Boleh kapan saja','Tanyakan dulu, karena es krim mencair menjadi encer di mulut','Es krim selalu level 4','Wajib setiap hari'],1,'Makanan yang mencair menjadi encer bisa tidak sesuai level minuman pasien.'],
  ['Pasien terlihat lebih lancar menelan. Bolehkah level dinaikkan sendiri?',['Boleh bila pasien minta','Jangan; catat dan tanyakan pada kontrol','Boleh setelah 3 hari','Boleh bila keluarga setuju'],1,'Perubahan level harus berdasarkan penilaian ulang tenaga kesehatan.'],
  ['Bagaimana memakai bubuk pengental minuman?',['Sesuka hati, makin banyak makin aman','Sesuai takaran di kemasan dan arahan tenaga kesehatan','Tidak perlu diaduk','Dicampur dengan obat'],1,'Takaran yang salah membuat kekentalan tidak sesuai level.'],
  ['Minuman level 0 artinya...',['Encer seperti air','Sangat kental','Tidak boleh minum','Kental sedang'],0,'Level 0 adalah minuman encer.']]},
 {id:'m4',t:'Tanda tersedak dan makanan masuk saluran napas',b:`
<h3>Mengapa ini penting</h3>
<p>Setelah stroke, otot menelan bisa melemah. Makanan, minuman, atau ludah bisa masuk ke saluran napas. Bila berulang, bisa terjadi infeksi paru (pneumonia aspirasi).</p>
<h3>Tanda yang perlu dicatat dan disampaikan</h3>
<ul><li>Batuk atau tersedak saat atau setelah menelan</li><li>Suara terdengar basah, berkumur, atau serak setelah minum</li><li>Napas berbunyi atau terengah setelah makan</li><li>Makanan tertahan lama di mulut atau keluar dari mulut</li><li>Makan menjadi sangat lama atau pasien menolak makan</li><li>Demam berulang, atau batuk berdahak setelah makan</li></ul>
<p>Masuknya makanan ke saluran napas <b>bisa terjadi tanpa batuk</b>. Jadi perhatikan juga tanda lain seperti demam dan suara basah.</p>
<p>Catat <b>jam, jenis makanan, dan kejadiannya</b> di kolom catatan sisa makan (Bab 5), lalu tunjukkan saat kontrol.</p>
<h3>Bila pasien tersedak</h3>
<ul><li><b>Masih bisa batuk keras dan bicara:</b> biarkan pasien terus batuk dan awasi. Jangan beri minum.</li><li><b>Tidak bisa bicara, tidak bisa bernapas, atau wajah membiru:</b> ini darurat. Minta orang lain menelepon 119 dan lakukan pertolongan tersedak bila Anda sudah pernah dilatih.</li><li>Jangan mengorek mulut dengan jari tanpa melihat benda yang menyumbat, karena bisa terdorong lebih dalam.</li><li>Ikuti kursus pertolongan pertama bila ada kesempatan.</li></ul>`,
 q:[
  ['Suara pasien terdengar basah setelah minum. Artinya...',['Normal, tidak perlu dicatat','Bisa tanda minuman masuk saluran napas; catat dan sampaikan ke tenaga kesehatan','Pasien perlu minum lebih banyak','Pasien kurang tidur'],1,'Suara basah bisa menandakan cairan masuk ke saluran napas.'],
  ['Pasien tersedak berat dan tidak bisa bernapas. Apa yang dilakukan?',['Menunggu sampai reda','Memberi minum','Segera minta pertolongan darurat dan hubungi 119','Membaringkan pasien'],2,'Tersedak berat adalah keadaan darurat.'],
  ['Pasien tersedak tetapi masih bisa batuk keras. Sebaiknya...',['Segera beri minum','Biarkan pasien terus batuk dan awasi','Tepuk perut keras-keras','Baringkan telentang'],1,'Batuk yang kuat adalah cara tubuh mengeluarkan sumbatan.'],
  ['Apakah makanan bisa masuk ke saluran napas tanpa batuk?',['Tidak mungkin','Bisa, jadi perhatikan tanda lain seperti demam dan suara basah'],1,'Masuknya makanan ke saluran napas bisa terjadi diam-diam.'],
  ['Pasien sering demam dan batuk berdahak setelah makan. Apa artinya?',['Hanya masuk angin','Bisa tanda infeksi paru; segera periksakan ke tenaga kesehatan','Tanda pasien sehat','Tidak perlu diperhatikan'],1,'Demam berulang setelah makan bisa berkaitan dengan aspirasi.'],
  ['Saat pasien tersedak, bolehkah diberi minum?',['Boleh, agar makanan turun','Jangan','Boleh air hangat','Boleh sedikit'],1,'Minum saat tersedak bisa menambah sumbatan.'],
  ['Bolehkah mengorek mulut pasien dengan jari tanpa melihat sumbatannya?',['Boleh, cara paling cepat','Jangan, karena sumbatan bisa terdorong lebih dalam','Wajib dilakukan','Boleh bila pasien tidur'],1,'Mengorek tanpa melihat bisa memperparah sumbatan.'],
  ['Apa yang sebaiknya dicatat saat pasien batuk ketika makan?',['Merek sendok','Jam, jenis makanan, dan kejadiannya','Cuaca','Nama acara TV'],1,'Catatan ini membantu tenaga kesehatan menilai kemampuan menelan.'],
  ['Makanan sering tertahan lama di mulut pasien. Artinya...',['Pasien menikmati makanan','Bisa tanda kesulitan menelan; sampaikan ke tenaga kesehatan','Makanan kurang asin','Tidak berarti apa-apa'],1,'Makanan yang tertahan menandakan menelan belum lancar.'],
  ['Di SANTAP, kejadian batuk atau tersedak dicatat di...',['Bab 1 Ukur tubuh','Kolom catatan sisa makan di Bab 5','Halaman Tentang','Tidak bisa dicatat'],1,'Catatan sisa makan ikut masuk ringkasan kontrol.']]},
 {id:'m5',t:'Perawatan mulut',b:`
<h3>Mengapa penting</h3>
<p>Mulut yang kotor penuh kuman. Bila ludah berkuman tertelan masuk ke paru-paru, bisa terjadi infeksi paru. Penelitian menunjukkan perawatan mulut yang rutin membantu mencegahnya. Pasien yang makan lewat selang <b>tetap perlu</b> perawatan mulut.</p>
<h3>Alat</h3>
<p>Sikat gigi berbulu lembut dan kepala kecil, sedikit pasta gigi, gelas kecil air, kain kasa atau kapas lembap, handuk, dan wadah untuk meludah.</p>
<h3>Langkah</h3>
<ol><li>Dudukkan pasien setegak mungkin. Bila harus berbaring, ikuti posisi yang diajarkan perawat.</li><li>Sikat gigi dan gusi dengan lembut, termasuk bagian dalam.</li><li>Bersihkan lidah, langit-langit, dan bagian dalam pipi, terutama sisi yang lemah.</li><li>Bila pasien sulit menelan atau berkumur, pakai sedikit air atau kain kasa lembap untuk mengusap sisa busa. Jangan membuat pasien menelan banyak air kumur.</li><li>Oleskan pelembap bibir bila bibir kering.</li><li>Lakukan pagi, setelah makan, dan malam sebelum tidur.</li></ol>
<h3>Gigi palsu</h3>
<p>Lepas dan bersihkan setiap hari, simpan sesuai petunjuk dokter gigi, dan periksa apakah ada luka di gusi.</p>
<h3>Kapan periksa ke tenaga kesehatan</h3>
<p>Gusi terus berdarah, sariawan atau luka yang tidak sembuh, bercak putih di mulut, gigi goyang atau sakit, atau bau mulut yang tidak hilang. Obat kumur dipakai hanya bila dianjurkan tenaga kesehatan.</p>`,
 q:[
  ['Mengapa perawatan mulut penting setelah stroke?',['Supaya wangi saja','Mengurangi risiko infeksi paru','Pasti menambah nafsu makan','Tidak penting'],1,'Kuman mulut yang tertelan ke paru dapat menyebabkan pneumonia.'],
  ['Pasien makan lewat selang. Apakah tetap perlu perawatan mulut?',['Tidak, karena tidak makan lewat mulut','Ya, tetap perlu'],1,'Kuman tetap tumbuh di mulut walau tidak makan lewat mulut.'],
  ['Sikat gigi yang dianjurkan adalah...',['Bulu keras agar bersih','Bulu lembut dengan kepala kecil','Sikat kawat','Tidak perlu sikat'],1,'Sikat lembut tidak melukai gusi.'],
  ['Selain gigi, bagian apa yang juga dibersihkan?',['Lidah, gusi, langit-langit, dan bagian dalam pipi','Hanya gigi depan','Hanya bibir','Tidak ada'],0,'Kuman juga menempel di lidah, gusi, dan pipi.'],
  ['Pasien sulit menelan dan tidak bisa berkumur. Cara membersihkan sisa busa?',['Beri banyak air untuk ditelan','Usap dengan sedikit air atau kain kasa lembap','Biarkan saja','Pakai obat kumur banyak'],1,'Jangan membuat pasien menelan banyak air kumur.'],
  ['Gigi palsu sebaiknya...',['Tidak pernah dilepas','Dilepas dan dibersihkan setiap hari','Dicuci seminggu sekali','Dipakai saat tidur tanpa dibersihkan'],1,'Gigi palsu yang kotor menyimpan kuman.'],
  ['Mengapa sisi pipi yang lemah perlu diperiksa?',['Tidak perlu','Sisa makanan sering tertinggal di sana','Agar pasien tertawa','Untuk mengukur demam'],1,'Sisa makanan bisa tertelan masuk saluran napas.'],
  ['Ada bercak putih atau sariawan yang tidak sembuh di mulut pasien. Sebaiknya...',['Dibiarkan','Diperiksakan ke tenaga kesehatan atau dokter gigi','Digosok keras','Diberi garam'],1,'Kelainan mulut yang menetap perlu diperiksa.'],
  ['Kapan obat kumur boleh dipakai?',['Kapan saja sebanyak-banyaknya','Hanya bila dianjurkan tenaga kesehatan','Diminum setiap pagi','Untuk menggantikan sikat gigi'],1,'Tidak semua obat kumur cocok, terutama bagi pasien sulit menelan.'],
  ['Kapan perawatan mulut dilakukan?',['Seminggu sekali','Pagi, setelah makan, dan malam sebelum tidur','Hanya saat bau mulut','Sebulan sekali'],1,'Perawatan rutin setiap hari paling bermanfaat.']]},
 {id:'m6',t:'Cukup minum dan membaca label',b:`
<h3>Cukup minum</h3>
<p>Penelitian menunjukkan pasien sulit menelan, terutama yang memakai minuman kental, sering <b>minum terlalu sedikit</b> karena kurang suka teksturnya. Kurang minum bisa menyebabkan sembelit, infeksi saluran kemih, dan lemas.</p>
<ul><li>Ikuti <b>target minum</b> dari tenaga kesehatan dan catat setiap gelas di Hari ini.</li><li>Tawarkan minum <b>sedikit-sedikit tetapi sering</b>, sesuai level minuman.</li><li>Variasikan rasa minuman yang sesuai level, agar pasien tidak bosan.</li><li>Tanda kurang minum yang perlu disampaikan: air kencing lebih sedikit atau pekat, bibir dan mulut kering, sembelit, lebih lemas dari biasanya.</li><li>Bila pasien <b>tiba-tiba bingung disertai bicara pelo atau lemah sesisi</b>, itu tanda darurat stroke. Segera hubungi 119.</li></ul>
<h3>Membaca label kemasan</h3>
<ul><li>Angka di tabel gizi biasanya untuk <b>satu takaran saji</b>, bukan seluruh kemasan. Bila satu kemasan berisi beberapa sajian dan dimakan semua, kalikan angkanya.</li><li><b>Natrium tidak sama dengan garam.</b> 1.000 mg natrium setara sekitar 2,5 g garam.</li><li>Kecap, saus, mi instan, makanan kaleng, dan makanan olahan sering tinggi natrium. Bandingkan dengan batas natrium dari ahli gizi.</li><li>"Dapat mengandung susu" artinya bisa ada susu dari proses produksi. Pasien yang alergi susu perlu berhati-hati dan bertanya ke ahli gizi.</li><li>Nutri-Level (huruf A sampai D) hanya untuk minuman.</li><li>Bahan tambahan pangan yang diizinkan tidak otomatis berbahaya. Yang dilarang akan ditandai merah di Bab 4.</li></ul>`,
 q:[
  ['Pasien memakai minuman yang dikentalkan. Apa risikonya?',['Biasanya minum lebih banyak','Bisa minum terlalu sedikit, jadi perlu dicatat'],1,'Banyak pasien kurang suka minuman kental sehingga minum lebih sedikit.'],
  ['1.000 mg natrium setara dengan garam sekitar...',['1 g','2,5 g','10 g','25 g'],1,'Natrium dikali sekitar 2,5 untuk memperkirakan garam.'],
  ['Mana tanda kurang minum yang perlu disampaikan ke tenaga kesehatan?',['Air kencing lebih sedikit atau pekat','Tidur nyenyak','Nafsu makan baik','Kulit lembap'],0,'Air kencing sedikit atau pekat bisa tanda kurang cairan.'],
  ['Cara membantu pasien minum lebih banyak adalah...',['Memberi satu gelas besar sekaligus','Menawarkan sedikit-sedikit tetapi sering, sesuai level minuman','Memaksa minum','Mengganti dengan minuman encer tanpa bertanya'],1,'Porsi kecil yang sering lebih mudah diterima dan tetap aman.'],
  ['Angka di tabel gizi kemasan biasanya untuk...',['Seluruh isi kemasan','Satu takaran saji yang tertulis','Satu hari','Satu minggu'],1,'Perhatikan takaran saji dan jumlah sajian per kemasan.'],
  ['Satu kemasan berisi 3 sajian dan pasien menghabiskan semuanya. Natrium yang dimakan adalah...',['Sama dengan angka per sajian','Angka per sajian dikali 3','Dibagi 3','Tidak bisa dihitung'],1,'Semua sajian yang dimakan dijumlahkan.'],
  ['Nutri-Level huruf A sampai D berlaku untuk...',['Semua makanan','Minuman','Obat','Sayur segar'],1,'Menurut aturan BPOM, Nutri-Level hanya untuk minuman.'],
  ['Kemasan bertuliskan "dapat mengandung susu", pasien alergi susu. Sebaiknya...',['Pasti aman','Berhati-hati dan tanyakan ke ahli gizi sebelum diberikan','Diberi dua kali lipat','Abaikan tulisan itu'],1,'Pernyataan itu berarti mungkin ada susu dari proses produksi.'],
  ['Bahan tambahan pangan yang diizinkan BPOM...',['Pasti berbahaya','Tidak otomatis berbahaya','Selalu dilarang untuk pasien','Sama dengan racun'],1,'Yang dilarang akan ditandai merah di Bab 4.'],
  ['Pasien tiba-tiba bingung dan bicaranya pelo. Apa yang dilakukan?',['Beri minum banyak karena pasti kurang minum','Anggap darurat stroke dan segera hubungi 119','Tunggu sampai besok','Ajak tidur'],1,'Bingung mendadak disertai bicara pelo adalah tanda darurat.']]}];
/* Sebar posisi jawaban benar agar tidak selalu di pilihan yang sama. Pilihan berupa angka tetap urut. */
(()=>{let k=0;for(const m of MODS)for(const q of m.q){const o=q[1],n=o.length;k++;if(o.every(x=>/^\d/.test(x)))continue;const t=(k*7+2)%n;if(t!==q[2]){[o[t],o[q[2]]]=[o[q[2]],o[t]];q[2]=t}}})();
