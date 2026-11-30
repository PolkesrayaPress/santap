<?php
// Salin file ini menjadi config.php lalu isi. config.php tidak bisa dibuka dari peramban.
return [
  // Penyedia AI: 'openrouter', 'gemini', 'openai', 'anthropic', atau 'mock' (uji tanpa biaya).
  'provider' => 'openrouter',
  'api_key'  => 'ISI_KUNCI_API_ANDA',

  // Model untuk BACA FOTO: harus model visi (bisa membaca gambar).
  // OpenRouter gratis: pilih model berakhiran :free yang mendukung gambar di openrouter.ai/collections/free-models
  'model'    => 'ISI_ID_MODEL_VISI:free',

  // Model untuk TANYA NUTRIBESTIE (teks). Boleh sama dengan model visi.
  'chat_model' => 'ISI_ID_MODEL_TEKS:free',

  // Batas per pengguna per menit.
  'rate_per_minute' => 6,

  // Batas total permintaan per hari untuk SEMUA pengguna (foto + tanya jawab).
  // Paket gratis OpenRouter: 50/hari per akun; 1.000/hari setelah pernah membeli kredit 10 USD.
  // Sisakan cadangan, misalnya 45 atau 950. Isi 0 untuk tanpa batas.
  'daily_cap' => 45,

  // Isi dengan alamat situs Anda, misalnya 'https://santap.contoh.id', agar situs lain tidak bisa memakai server ini.
  'allowed_origin' => '',

  // Kode akses opsional. Bila diisi, pengguna harus mengetik kode yang sama di halaman Data saya.
  // Ini perlindungan dasar, bukan sistem login: siapa pun yang tahu kodenya bisa memakai server.
  'access_code' => '',

  // Terima masukan pengguna dari halaman Beri masukan (true/false). Masukan disimpan di api/data/masukan.jsonl,
  // folder yang tertutup dari akses web. Isinya hanya tentang aplikasi, tanpa data pasien.
  'masukan' => false,
];
