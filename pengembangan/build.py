"""Bangun SANTAP v6: src/ -> dist/ (index.html, sw.js, manifest.webmanifest).
Repo ini bawaan TEMA='' (tema asli). Edisi lain: TEMA=kayu python3 build.py (tema Kayu bawaan, tetap bisa ganti ke Terang dan Gelap); TEMA= python3 build.py untuk tema asli."""
import hashlib, json, re, os, shutil, pathlib
R = pathlib.Path(__file__).parent
S = R / 'src'
VER = '6.10.0'
TEMA = os.environ.get('TEMA', '').strip().lower()
EDISI = {'kayu': {'nama': 'Kayu', 'bg': '#F4ECE3', 'theme': '#3E362E'}}
assert TEMA in ('', *EDISI), 'Tema tidak dikenal: ' + TEMA
D = R.parent  # hasil langsung ke akar repo
BAB = [
 ('ukur', 'Satu', 'Ukur tubuh', 'Perkiraan tinggi dan berat badan untuk pasien yang tidak bisa berdiri. Setiap hasil menampilkan status formula dan ketidakpastiannya.'),
 ('tekstur', 'Dua', 'Rencana tekstur', 'Salin rencana dari tenaga kesehatan: cara makan, tekstur makanan, kekentalan minuman, batas garam, dan target minum. Aplikasi tidak menentukan level.'),
 ('menu', 'Tiga', 'Menu', 'Daftar menu yang disetujui ahli gizi dan rencana makan seminggu. Ide hidangan berstatus draf sampai disetujui.'),
 ('label', 'Empat', 'Cek label', 'Periksa makanan kemasan sebelum diberikan: natrium terhadap batas pasien, pantangan, alergen, gula dan pemanis, bahan tambahan pangan, klaim kemasan, dan tingkat pengolahan.'),
 ('harian', 'Lima', 'Catatan harian', 'Minum, sisa makan, perawatan mulut, berat badan, tekanan darah, hasil lab, catatan harian, dan vitamin K. Semua ikut masuk ringkasan kontrol.'),
 ('kelas', 'Enam', 'Kelas pengasuh', 'Enam materi, masing-masing 10 soal, ditambah cek diri untuk pengasuh.'),
 ('tanya', 'Tujuh', 'Tanya NutriBestie', 'Tanya jawab santai seputar label pangan. Untuk keputusan diet pasien, tetap tanyakan ke ahli gizi.'),
]
pages = (S / 'pages_app.html').read_text() + '\n' + (S / 'pages_info.html').read_text()
for i, (sid, word, title, intro) in enumerate(BAB):
    n = i + 1
    open_tag = f'<section id="{sid}" data-bab hidden>'
    assert open_tag in pages, sid
    head = (f'<section id="{sid}" data-bab data-title="Bab {n} {title}" hidden>\n<div class="babhead"><span class="num" aria-hidden="true">0{n}</span>'
            f'<div><p class="eyebrow">Bab {word}</p><h1>{title}</h1></div><p class="intro">{intro}</p></div>')
    a = pages.index(open_tag)
    pages = pages[:a] + head + pages[a + len(open_tag):]
    b = pages.index('<!--/bab-->', a)
    prev = f'<a href="#{BAB[i-1][0]}">&lsaquo; Bab {i} {BAB[i-1][2]}</a>' if i else '<a href="#buku">&lsaquo; Daftar isi</a>'
    nxt = f'<a href="#{BAB[i+1][0]}">Bab {n+1} {BAB[i+1][2]} &rsaquo;</a>' if i + 1 < len(BAB) else '<a href="#kontrol">Lampiran: kontrol &rsaquo;</a>'
    foot = f'<nav class="babfoot" aria-label="Pindah bab">{prev}<span class="small">Bab {n} dari {len(BAB)}</span>{nxt}</nav>\n'
    pages = pages[:b] + foot + pages[b + len('<!--/bab-->'):]
assert '<!--/bab-->' not in pages
js = '(()=>{"use strict";\n' + '\n'.join((S / f).read_text() for f in ['db.js', 'label_prompt.js', 'nb_rules.js', 'kelas.js', 'nb_label.js', 'app.js', 'peran.js', 'tren.js', 'kartu.js', 'catatan.js', 'kunjungan.js', 'istilah.js', 'pulang.js', 'riwayat.js', 'lompat.js']) + '\n})();'
css = (S / 'styles.css').read_text()
VERLBL = VER
if TEMA:
    css += '\n' + (S / f'styles_{TEMA}.css').read_text()
    old = "const TORDER=['light','dark'],TDEF=null;"
    assert old in js
    js = js.replace(old, f"const TORDER=['{TEMA}','light','dark'],TDEF='{TEMA}';")
    VERLBL = VER + ' edisi ' + EDISI[TEMA]['nama']
html = (S / 'layout.html').read_text().replace('{{CSS}}', css).replace('{{PAGES}}', pages).replace('{{JS}}', js).replace('{{VER}}', VERLBL)
if TEMA:
    html = html.replace('<meta name="theme-color" content="#0B3B40">', f'<meta name="theme-color" content="{EDISI[TEMA]["theme"]}">').replace('<html lang="id">', f'<html lang="id" data-theme="{TEMA}">', 1)
for bad in ['\u2014', 'fonts.googleapis', 'fonts.gstatic', '{{']:
    assert bad not in html, bad
ids = re.findall(r'\bid="([^"]+)"', html)
dup = {x for x in ids if ids.count(x) > 1}
assert not dup, dup
(D / 'index.html').write_text(html)
assets = ['./', 'index.html', 'manifest.webmanifest'] + sorted('fonts/' + p.name for p in (D / 'fonts').glob('*.woff2')) + ['icons/logo.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png', 'icons/apple-touch-icon.png']
h = hashlib.sha256(html.encode()).hexdigest()[:10]
(D / 'manifest.webmanifest').write_text(json.dumps({
 'name': 'SANTAP: Sajian Aman, Nutrisi Tepat, Asuhan Pascastroke', 'short_name': 'SANTAP', 'description': 'Sajian Aman, Nutrisi Tepat, Asuhan Pascastroke. Buku rawat digital untuk pengasuh penyintas stroke di rumah.',
 'lang': 'id', 'start_url': './', 'scope': './', 'display': 'standalone', 'background_color': EDISI[TEMA]['bg'] if TEMA else '#F6F3EE', 'theme_color': EDISI[TEMA]['theme'] if TEMA else '#0B3B40',
 'icons': [{'src': 'icons/icon-192.png', 'sizes': '192x192', 'type': 'image/png'}, {'src': 'icons/icon-512.png', 'sizes': '512x512', 'type': 'image/png'}, {'src': 'icons/maskable-512.png', 'sizes': '512x512', 'type': 'image/png', 'purpose': 'maskable'}]}, ensure_ascii=False, indent=1))
sw = f"""/* SANTAP service worker {VER}. Menyimpan aplikasi agar bisa dibuka tanpa internet. Tidak pernah menyimpan api/ atau data pengguna. */
const CACHE='santap-{VER}{('-' + TEMA) if TEMA else ''}-{h}';
const ASSETS={json.dumps(assets)};
self.addEventListener('install',e=>{{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)))}});
self.addEventListener('activate',e=>{{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('santap-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))}});
self.addEventListener('message',e=>{{if(e.data&&e.data.type==='SKIP_WAITING')self.skipWaiting()}});
self.addEventListener('fetch',e=>{{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);if(u.origin!==location.origin||u.pathname.includes('/api/'))return;
 if(r.mode==='navigate'){{e.respondWith(Promise.race([fetch(r,{{cache:'no-store'}}).then(x=>{{if(!x.ok)throw 0;return x}}),new Promise((_,j)=>setTimeout(j,4000))]).catch(()=>caches.match('index.html').then(m=>m||fetch(r))));return}}
 e.respondWith(caches.match(r,{{ignoreSearch:true}}).then(m=>m||fetch(r)))}});
"""
(D / 'sw.js').write_text(sw)
(D / '.nojekyll').write_text('')
print('index.html', len(html), 'bytes; cache', h, '; sections', html.count('<section '))
