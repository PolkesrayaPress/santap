"""Bangun SANTAP v6: src/ -> dist/ (index.html, sw.js, manifest.webmanifest)."""
import hashlib, json, re, pathlib
R = pathlib.Path(__file__).parent
S, D = R / 'src', R.parent  # hasil langsung ke akar repo
VER = '6.1.0'
BAB = [
 ('ukur', 'Satu', 'Ukur tubuh', 'Perkiraan tinggi dan berat badan untuk pasien yang tidak bisa berdiri. Setiap hasil menampilkan status formula dan ketidakpastiannya.'),
 ('tekstur', 'Dua', 'Rencana tekstur', 'Salin rencana dari tenaga kesehatan: cara makan, tekstur makanan, kekentalan minuman, batas garam, dan target minum. Aplikasi tidak menentukan level.'),
 ('menu', 'Tiga', 'Menu', 'Daftar menu yang disetujui ahli gizi dan rencana makan seminggu. Ide hidangan berstatus draf sampai disetujui.'),
 ('label', 'Empat', 'Cek label', 'Periksa makanan kemasan sebelum diberikan: natrium terhadap batas pasien, pantangan, alergen, dan bahan tambahan pangan.'),
 ('harian', 'Lima', 'Catatan harian', 'Minum, perawatan mulut, berat badan, sisa makan, dan vitamin K. Semua ikut tercetak di ringkasan kontrol.'),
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
js = '(()=>{"use strict";\n' + '\n'.join((S / f).read_text() for f in ['db.js', 'label_prompt.js', 'nb_rules.js', 'kelas.js', 'nb_label.js', 'app.js']) + '\n})();'
html = (S / 'layout.html').read_text().replace('{{CSS}}', (S / 'styles.css').read_text()).replace('{{PAGES}}', pages).replace('{{JS}}', js).replace('{{VER}}', VER)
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
 'lang': 'id', 'start_url': './', 'scope': './', 'display': 'standalone', 'background_color': '#F6F3EE', 'theme_color': '#0B3B40',
 'icons': [{'src': 'icons/icon-192.png', 'sizes': '192x192', 'type': 'image/png'}, {'src': 'icons/icon-512.png', 'sizes': '512x512', 'type': 'image/png'}, {'src': 'icons/maskable-512.png', 'sizes': '512x512', 'type': 'image/png', 'purpose': 'maskable'}]}, ensure_ascii=False, indent=1))
sw = f"""/* SANTAP service worker {VER}. Menyimpan aplikasi agar bisa dibuka tanpa internet. Tidak pernah menyimpan api/ atau data pengguna. */
const CACHE='santap-{VER}-{h}';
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
