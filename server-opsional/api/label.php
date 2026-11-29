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
Anda adalah penyalin label pangan olahan Indonesia. Tugas Anda HANYA menyalin apa yang terlihat pada foto, bukan menilai.
Aturan:
- Jangan menebak. Jika suatu angka atau teks tidak terlihat jelas, isi null dan sebutkan di "tidak_terbaca".
- Salin angka persis seperti di label. Gunakan titik sebagai pemisah desimal pada JSON.
- "basis" adalah dasar angka zat gizi pada tabel: "per_sajian", "per_100g", atau "per_100ml". Jika tabel punya keduanya, ambil kolom per sajian.
- Natrium dalam miligram. Jika label hanya mencantumkan garam (g), isi "garam_g" dan biarkan "natrium_mg" null. Jangan mengonversi.
- "gula_g" adalah gula total pada tabel gizi. Jangan menghitung dari komposisi.
- "komposisi" disalin lengkap persis, termasuk kode INS. "pernyataan_alergen" disalin persis (misalnya "Mengandung ...", "Dapat mengandung ...").
- "petunjuk_penyajian" disalin bila ada (misalnya "seduh 1 sachet dengan 200 ml air").
- "jenis": "minuman_siap_minum", "minuman_bubuk_konsentrat", atau "pangan_lain", hanya jika jelas dari label; jika tidak, null.
Kembalikan HANYA JSON dengan kunci berikut:
{"nama_produk":null,"jenis":null,"basis":null,"takaran_saji":null,"satuan_takaran":null,"sajian_per_kemasan":null,"volume_saji_ml":null,"energi_kkal":null,"lemak_total_g":null,"lemak_jenuh_g":null,"protein_g":null,"gula_g":null,"natrium_mg":null,"garam_g":null,"komposisi":null,"pernyataan_alergen":null,"petunjuk_penyajian":null,"tidak_terbaca":[]}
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
  $text = json_encode(['nama_produk' => 'Contoh biskuit', 'jenis' => 'pangan_lain', 'basis' => 'per_sajian', 'takaran_saji' => 30, 'satuan_takaran' => 'g',
    'sajian_per_kemasan' => 4, 'volume_saji_ml' => null, 'energi_kkal' => 140, 'lemak_total_g' => 6, 'lemak_jenuh_g' => 3, 'protein_g' => 2, 'gula_g' => 8,
    'natrium_mg' => 95, 'garam_g' => null, 'komposisi' => 'Tepung terigu, gula, minyak nabati, susu bubuk, garam, pengembang natrium bikarbonat (INS 500(ii)), lesitin kedelai.',
    'pernyataan_alergen' => 'Mengandung gandum, susu, dan kedelai.', 'petunjuk_penyajian' => null, 'tidak_terbaca' => ['lemak trans']]);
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
    'model' => $model, 'max_tokens' => 2000,
    'messages' => [['role' => 'user', 'content' => [['type' => 'image', 'source' => ['type' => 'base64', 'media_type' => $mime, 'data' => $img]], ['type' => 'text', 'text' => $PROMPT]]]]]);
  $text = $j['content'][0]['text'] ?? '';
} else out(500, ['error' => 'Penyedia AI tidak dikenal di config.php.']);

/* Ambil objek JSON dari jawaban, lalu saring hanya kunci yang diizinkan */
if (preg_match('/\{.*\}/s', (string)$text, $m) !== 1) out(502, ['error' => 'Jawaban AI tidak berbentuk data label.']);
$d = json_decode($m[0], true);
if (!is_array($d)) out(502, ['error' => 'Jawaban AI tidak dapat dibaca.']);
$num = ['takaran_saji','sajian_per_kemasan','volume_saji_ml','energi_kkal','lemak_total_g','lemak_jenuh_g','protein_g','gula_g','natrium_mg','garam_g'];
$str = ['nama_produk','jenis','basis','satuan_takaran','komposisi','pernyataan_alergen','petunjuk_penyajian'];
$clean = [];
foreach ($num as $k) { $v = $d[$k] ?? null; $clean[$k] = is_numeric($v) ? (float)$v : null; }
foreach ($str as $k) { $v = $d[$k] ?? null; $clean[$k] = is_string($v) ? mb_substr(trim($v), 0, 4000) : null; }
if (!in_array($clean['basis'], ['per_sajian','per_100g','per_100ml'], true)) $clean['basis'] = null;
if (!in_array($clean['jenis'], ['minuman_siap_minum','minuman_bubuk_konsentrat','pangan_lain'], true)) $clean['jenis'] = null;
$clean['tidak_terbaca'] = array_values(array_map(fn($x) => mb_substr((string)$x, 0, 120), array_filter((array)($d['tidak_terbaca'] ?? []), 'is_string')));
out(200, ['data' => $clean]);
