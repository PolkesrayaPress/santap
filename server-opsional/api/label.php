<?php
/* SANTAP: proxy baca foto label (NutriBestie).
   Tugas AI hanya MENYALIN isi label ke JSON. Interpretasi dilakukan mesin deterministik di peramban.
   Foto tidak disimpan di server ini. */
declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store');

function out(int $code, array $body): void { http_response_code($code); echo json_encode($body, JSON_UNESCAPED_UNICODE); exit; }

$cfgFile = __DIR__ . '/config.php';
if (!is_file($cfgFile)) out(500, ['error' => 'Server belum dikonfigurasi (config.php tidak ada).']);
$cfg = require $cfgFile;

$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($origin !== '' && ($cfg['allowed_origin'] ?? '') !== '') {
  if ($origin !== $cfg['allowed_origin']) out(403, ['error' => 'Asal permintaan tidak diizinkan.']);
  header('Access-Control-Allow-Origin: ' . $cfg['allowed_origin']);
}
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') out(405, ['error' => 'Gunakan POST.']);
/* Kode akses opsional (bukan login yang kuat; lihat BACA-SAYA-SERVER.txt) */
$need = (string)($cfg['access_code'] ?? '');
if ($need !== '' && !hash_equals($need, (string)($_SERVER['HTTP_X_SANTAP_CODE'] ?? ''))) out(401, ['error' => 'Kode akses server kosong atau salah.']);

/* Batas laju sederhana per IP, disimpan di folder sementara tanpa data pribadi selain hash IP */
$ip = hash('sha256', ($_SERVER['REMOTE_ADDR'] ?? '0') . __DIR__);
$rf = sys_get_temp_dir() . '/pulih_rl_' . $ip;
$now = time(); $hits = [];
if (is_file($rf)) { $hits = array_filter(array_map('intval', explode(',', (string)file_get_contents($rf))), fn($t) => $t > $now - 60); }
if (count($hits) >= (int)($cfg['rate_per_minute'] ?? 6)) out(429, ['error' => 'Terlalu banyak permintaan. Coba lagi sebentar lagi.']);
$hits[] = $now; file_put_contents($rf, implode(',', $hits), LOCK_EX);
/* Kuota harian bersama untuk seluruh pengguna (penting pada paket gratis OpenRouter) */
$qf = sys_get_temp_dir() . '/pulih_quota_' . md5(__DIR__) . '_' . gmdate('Ymd');
$used = is_file($qf) ? (int)file_get_contents($qf) : 0;
if (($cfg['daily_cap'] ?? 0) > 0 && $used >= (int)$cfg['daily_cap']) out(429, ['error' => 'Kuota baca foto hari ini sudah habis. Isi formulir secara manual atau coba lagi besok.']);
file_put_contents($qf, (string)($used + 1), LOCK_EX);

$raw = file_get_contents('php://input', false, null, 0, 6_000_000);
$in = json_decode((string)$raw, true);
if (!is_array($in) || empty($in['image']) || empty($in['mime'])) out(400, ['error' => 'Foto tidak terkirim.']);
if (empty($in['consent'])) out(400, ['error' => 'Persetujuan pengiriman foto belum diberikan.']);
$mime = (string)$in['mime'];
if (!in_array($mime, ['image/jpeg', 'image/png', 'image/webp'], true)) out(415, ['error' => 'Format foto harus JPG, PNG, atau WEBP.']);
$img = (string)$in['image'];
if (strlen($img) > 5_500_000 || base64_decode($img, true) === false) out(413, ['error' => 'Foto terlalu besar atau rusak.']);

$PROMPT = <<<TXT
Anda adalah pembaca label pangan olahan Indonesia untuk aplikasi SANTAP (mesin baca NutriBestie). Tugas Anda MENYALIN semua yang terlihat pada foto label yang saya lampirkan (boleh lebih dari satu foto). Jangan menilai, jangan memberi saran, jangan menyebut aman atau berbahaya.

ATURAN UMUM
1. Jangan menebak atau mengarang. Salin angka dan teks persis seperti di label. Gunakan titik sebagai pemisah desimal.
2. Setiap bagian dan setiap zat gizi inti WAJIB diberi status di objek "status", memakai salah satu dari empat nilai:
   "terbaca" = terlihat dan jelas; "tidak_terbaca" = terlihat tetapi buram, terpotong, atau silau; "tidak_terlihat" = bagian itu tidak ada di foto; "tidak_relevan" = tidak berlaku untuk produk ini (misalnya volume ml untuk makanan padat).
   Nilai null hanya boleh jika statusnya bukan "terbaca". Null bukan berarti gagal membaca.
3. Bila ada bagian yang belum terlihat, tulis di "foto_tambahan" bagian kemasan mana yang perlu difoto (misalnya "komposisi", "pernyataan alergen", "bagian depan kemasan").

TABEL INFORMASI NILAI GIZI
4. "basis" adalah dasar angka di tabel: "per_sajian", "per_100g", "per_100ml", atau "per_kemasan". Bila tabel punya kolom per sajian, isi "inti" dari kolom per sajian.
5. "gizi" berisi SEMUA baris tabel gizi apa adanya, termasuk energi dari lemak, karbohidrat, serat, vitamin, dan mineral. Tiap baris: {"zat":"nama persis","nilai":angka atau null,"satuan":"kkal/g/mg/mcg/IU","akg_persen":angka atau null}.
6. "inti" diisi dari tabel yang sama untuk zat berikut. Natrium dalam mg. Jika label hanya mencantumkan garam (g), isi "garam_g" dan biarkan "natrium_mg" null; jangan mengonversi. "gula_g" adalah gula total; jangan menghitung dari komposisi.
7. "nutri_level_tercantum": huruf Nutri-Level (A, B, C, atau D) bila tercetak di kemasan; jika tidak ada, null.

BAGIAN LAIN
8. "komposisi": salin lengkap persis, termasuk kode INS dan persentase bahan bila ada.
9. "alergen.mengandung": salin kalimat "Mengandung ..." persis. "alergen.dapat_mengandung": salin kalimat "Dapat mengandung ...", "Diproduksi di fasilitas yang juga mengolah ...", atau sejenisnya persis.
10. "klaim": salin setiap tulisan klaim di kemasan apa adanya, satu klaim satu item (misalnya "Rendah gula", "Tinggi kalsium", "Tanpa pengawet", "Dengan buah asli"). Jangan menilai klaimnya.
11. "petunjuk_penyajian", "petunjuk_penyimpanan", "kedaluwarsa" (tanggal persis), "izin_edar" (misalnya "BPOM RI MD ..."), "berat_bersih" disalin bila ada.
12. "jenis": "minuman_siap_minum", "minuman_bubuk_konsentrat", "pangan_padat", atau "pangan_lain", hanya jika jelas.

Balas HANYA dengan satu blok JSON berikut, tanpa penjelasan lain:
{"versi":"santap-label-2","nama_produk":null,"jenis":null,"basis":null,"takaran_saji":null,"satuan_takaran":null,"sajian_per_kemasan":null,"berat_bersih":null,"volume_saji_ml":null,"inti":{"energi_kkal":null,"energi_dari_lemak_kkal":null,"lemak_total_g":null,"lemak_jenuh_g":null,"lemak_trans_g":null,"kolesterol_mg":null,"protein_g":null,"karbohidrat_total_g":null,"serat_pangan_g":null,"gula_g":null,"natrium_mg":null,"garam_g":null},"gizi":[],"nutri_level_tercantum":null,"komposisi":null,"alergen":{"mengandung":null,"dapat_mengandung":null},"klaim":[],"petunjuk_penyajian":null,"petunjuk_penyimpanan":null,"kedaluwarsa":null,"izin_edar":null,"status":{"nama_produk":null,"takaran_saji":null,"tabel_gizi":null,"energi_kkal":null,"energi_dari_lemak_kkal":null,"lemak_total_g":null,"lemak_jenuh_g":null,"lemak_trans_g":null,"kolesterol_mg":null,"protein_g":null,"karbohidrat_total_g":null,"serat_pangan_g":null,"gula_g":null,"natrium_mg":null,"garam_g":null,"volume_saji_ml":null,"komposisi":null,"alergen":null,"klaim":null,"petunjuk_penyajian":null,"kedaluwarsa":null,"izin_edar":null},"foto_tambahan":[],"catatan":null}
TXT;

$provider = (string)($cfg['provider'] ?? 'mock');
$model = (string)($cfg['model'] ?? '');
$key = (string)($cfg['api_key'] ?? '');

function post(string $url, array $headers, array $body): array {
  $ch = curl_init($url);
  curl_setopt_array($ch, [CURLOPT_POST => true, CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 60,
    CURLOPT_HTTPHEADER => array_merge(['Content-Type: application/json'], $headers),
    CURLOPT_POSTFIELDS => json_encode($body)]);
  $res = curl_exec($ch); $code = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE); $err = curl_error($ch); curl_close($ch);
  if ($res === false) out(502, ['error' => 'Tidak dapat menghubungi layanan AI.', 'detail' => $err]);
  $j = json_decode((string)$res, true);
  if ($code >= 400 || !is_array($j)) out(502, ['error' => 'Layanan AI menolak permintaan (kode ' . $code . ').']);
  return $j;
}

if ($provider === 'mock') {
  $text = json_encode(json_decode('{"versi": "santap-label-2", "nama_produk": "Contoh biskuit", "jenis": "pangan_padat", "basis": "per_sajian", "takaran_saji": 30, "satuan_takaran": "g", "sajian_per_kemasan": 4, "berat_bersih": "120 g", "volume_saji_ml": null, "inti": {"energi_kkal": 140, "energi_dari_lemak_kkal": 50, "lemak_total_g": 6, "lemak_jenuh_g": 3, "lemak_trans_g": null, "kolesterol_mg": null, "protein_g": 2, "karbohidrat_total_g": 20, "serat_pangan_g": 1, "gula_g": 8, "natrium_mg": 95, "garam_g": null}, "gizi": [{"zat": "Energi total", "nilai": 140, "satuan": "kkal", "akg_persen": 7}, {"zat": "Lemak total", "nilai": 6, "satuan": "g", "akg_persen": 9}, {"zat": "Vitamin B1", "nilai": null, "satuan": null, "akg_persen": 20}], "nutri_level_tercantum": null, "komposisi": "Tepung terigu, gula, minyak nabati, susu bubuk, garam, pengembang natrium bikarbonat (INS 500(ii)), lesitin kedelai, perisa vanili.", "alergen": {"mengandung": "Mengandung gandum, susu, dan kedelai.", "dapat_mengandung": "Dapat mengandung kacang tanah."}, "klaim": ["Tinggi kalsium"], "petunjuk_penyajian": null, "petunjuk_penyimpanan": "Simpan di tempat sejuk dan kering.", "kedaluwarsa": null, "izin_edar": null, "status": {"nama_produk": "terbaca", "takaran_saji": "terbaca", "tabel_gizi": "terbaca", "lemak_trans_g": "tidak_terbaca", "kolesterol_mg": "tidak_terlihat", "volume_saji_ml": "tidak_relevan", "komposisi": "terbaca", "alergen": "terbaca", "klaim": "terbaca", "petunjuk_penyajian": "tidak_terlihat", "kedaluwarsa": "tidak_terlihat", "izin_edar": "tidak_terlihat"}, "foto_tambahan": ["tanggal kedaluwarsa"], "catatan": null}', true), JSON_UNESCAPED_UNICODE);
} elseif ($provider === 'gemini') {
  $j = post('https://generativelanguage.googleapis.com/v1beta/models/' . rawurlencode($model) . ':generateContent', ['x-goog-api-key: ' . $key], [
    'contents' => [['parts' => [['text' => $PROMPT], ['inline_data' => ['mime_type' => $mime, 'data' => $img]]]]],
    'generationConfig' => ['responseMimeType' => 'application/json', 'temperature' => 0]]);
  $text = $j['candidates'][0]['content']['parts'][0]['text'] ?? '';
} elseif ($provider === 'openrouter') {
  $j = post('https://openrouter.ai/api/v1/chat/completions', ['Authorization: Bearer ' . $key, 'X-Title: SANTAP'], [
    'model' => $model, 'temperature' => 0,
    'provider' => ['data_collection' => 'deny'],
    'messages' => [['role' => 'user', 'content' => [['type' => 'text', 'text' => $PROMPT], ['type' => 'image_url', 'image_url' => ['url' => 'data:' . $mime . ';base64,' . $img]]]]]]);
  $text = $j['choices'][0]['message']['content'] ?? '';
} elseif ($provider === 'openai') {
  $j = post('https://api.openai.com/v1/chat/completions', ['Authorization: Bearer ' . $key], [
    'model' => $model, 'temperature' => 0, 'response_format' => ['type' => 'json_object'],
    'messages' => [['role' => 'user', 'content' => [['type' => 'text', 'text' => $PROMPT], ['type' => 'image_url', 'image_url' => ['url' => 'data:' . $mime . ';base64,' . $img]]]]]]);
  $text = $j['choices'][0]['message']['content'] ?? '';
} elseif ($provider === 'anthropic') {
  $j = post('https://api.anthropic.com/v1/messages', ['x-api-key: ' . $key, 'anthropic-version: 2023-06-01'], [
    'model' => $model, 'max_tokens' => 4000,
    'messages' => [['role' => 'user', 'content' => [['type' => 'image', 'source' => ['type' => 'base64', 'media_type' => $mime, 'data' => $img]], ['type' => 'text', 'text' => $PROMPT]]]]]);
  $text = $j['content'][0]['text'] ?? '';
} else out(500, ['error' => 'Penyedia AI tidak dikenal di config.php.']);

/* Ambil objek JSON dari jawaban, lalu saring hanya kunci yang diizinkan */
if (preg_match('/\{.*\}/s', (string)$text, $m) !== 1) out(502, ['error' => 'Jawaban AI tidak berbentuk data label.']);
$d = json_decode($m[0], true);
if (!is_array($d)) out(502, ['error' => 'Jawaban AI tidak dapat dibaca.']);
/* Data dikirim ke aplikasi; pembersihan dan validasi lengkap dilakukan oleh cleanLabel() di aplikasi. */
function lim($v, int $depth = 0) {
  if ($depth > 4) return null;
  if (is_string($v)) return mb_substr($v, 0, 4000);
  if (is_int($v) || is_float($v) || is_bool($v) || $v === null) return $v;
  if (is_array($v)) { $o = []; $n = 0; foreach ($v as $k => $x) { if (++$n > 60) break; $o[is_int($k) ? $k : mb_substr((string)$k, 0, 40)] = lim($x, $depth + 1); } return $o; }
  return null;
}
$clean = lim($d);
out(200, ['data' => $clean]);
