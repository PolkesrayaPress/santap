<?php
/* SANTAP: menerima masukan pengguna tentang aplikasi (tanpa data pasien).
   Aktif hanya bila config.php berisi 'masukan' => true. Masukan disimpan sebagai satu baris JSON per kiriman
   di api/data/masukan.jsonl, folder yang tertutup dari akses web. */
declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store');
function out(int $code, array $body): void { http_response_code($code); echo json_encode($body, JSON_UNESCAPED_UNICODE); exit; }

$cfgFile = __DIR__ . '/config.php';
if (!is_file($cfgFile)) out(500, ['error' => 'Server belum dikonfigurasi (config.php tidak ada).']);
$cfg = require $cfgFile;
if (empty($cfg['masukan'])) out(404, ['error' => 'Penerimaan masukan tidak diaktifkan.']);
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($origin !== '' && ($cfg['allowed_origin'] ?? '') !== '') {
  if ($origin !== $cfg['allowed_origin']) out(403, ['error' => 'Asal permintaan tidak diizinkan.']);
  header('Access-Control-Allow-Origin: ' . $cfg['allowed_origin']);
}
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') out(405, ['error' => 'Gunakan POST.']);
$need = (string)($cfg['access_code'] ?? '');
if ($need !== '' && !hash_equals($need, (string)($_SERVER['HTTP_X_SANTAP_CODE'] ?? ''))) out(401, ['error' => 'Kode akses server kosong atau salah.']);

$in = json_decode((string)file_get_contents('php://input', false, null, 0, 20000), true);
if (!is_array($in)) out(400, ['error' => 'Data tidak terbaca.']);
$roles = ['pengasuh', 'keluarga', 'perawat', 'gizi', 'plp'];
$role = (string)($in['peran'] ?? '');
if (!in_array($role, $roles, true)) out(400, ['error' => 'Peran tidak dikenali.']);
$txt = fn($v, $n) => mb_substr(trim(preg_replace('/[\x00-\x1F\x7F]/u', ' ', (string)$v)), 0, $n);
$nilai = [];
foreach (array_slice((array)($in['nilai'] ?? []), 0, 8) as $q) {
  $v = (int)($q['v'] ?? 0);
  $nilai[] = ['p' => $txt($q['p'] ?? '', 120), 'v' => ($v >= 1 && $v <= 5) ? $v : null];
}
$row = [
  'waktu' => gmdate('c'),
  'versi' => $txt($in['versi'] ?? '', 20),
  'peran' => $role,
  'pemakaian' => $txt($in['pemakaian'] ?? '', 40),
  'nilai' => $nilai,
  'membantu' => array_map(fn($x) => $txt($x, 40), array_slice((array)($in['membantu'] ?? []), 0, 12)),
  'membingungkan' => $txt($in['membingungkan'] ?? '', 1000),
  'saran' => $txt($in['saran'] ?? '', 1000),
];
$dir = __DIR__ . '/data';
if (!is_dir($dir) && !mkdir($dir, 0750, true)) out(500, ['error' => 'Folder data tidak bisa dibuat.']);
if (!is_file($dir . '/.htaccess')) file_put_contents($dir . '/.htaccess', "<IfModule mod_authz_core.c>\n  Require all denied\n</IfModule>\n<IfModule !mod_authz_core.c>\n  Deny from all\n</IfModule>\n");
$file = $dir . '/masukan.jsonl';
if (is_file($file) && filesize($file) > 5_000_000) out(507, ['error' => 'Kapasitas penyimpanan masukan penuh. Hubungi pengelola.']);
if (file_put_contents($file, json_encode($row, JSON_UNESCAPED_UNICODE) . "\n", FILE_APPEND | LOCK_EX) === false) out(500, ['error' => 'Masukan gagal disimpan.']);
out(200, ['ok' => true]);
