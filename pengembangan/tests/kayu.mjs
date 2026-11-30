// Uji edisi Kayu (dist-kayu di 127.0.0.1:8766). Jalankan: node tests/kayu.mjs
import { createRequire } from 'module';
import fs from 'fs';
const require = createRequire('/home/claude/.npm-global/lib/node_modules/@playwright/mcp/');
const { chromium } = require('playwright-core');
const URL0 = 'http://127.0.0.1:8766/', OUT = new URL('./shots-kayu/', import.meta.url).pathname; fs.mkdirSync(OUT, { recursive: true });
const res = []; const ok = (m, n, c, info = '') => { res.push({ mod: m, name: n, pass: !!c, info }); console.log((c ? 'LULUS ' : 'GAGAL ') + m + ' ' + n + ' ' + (c ? '' : info)) };
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const errs = [];
const contrast = p => p.evaluate(() => {
  const L = h => { const c = h.match(/[\d.]+/g).slice(0, 3).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4 }); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2] };
  const cr = (a, b) => { const x = [L(a), L(b)].sort((m, n) => n - m); return (x[0] + .05) / (x[1] + .05) };
  const bgOf = e => { while (e) { const gi = getComputedStyle(e).backgroundImage; if (gi && gi.includes('gradient') && !e.matches('.paper')) { const m = gi.match(/rgba?\([^)]+\)/); if (m) return m[0] } const c = getComputedStyle(e).backgroundColor; const al = c && c.startsWith('rgba') ? parseFloat(c.split(',')[3]) : 1; if (c && c !== 'transparent' && al >= 0.5) return c; e = e.parentElement } return 'rgb(255,255,255)' };
  const bad = [];
  for (const e of document.querySelectorAll('section:not([hidden]) p, section:not([hidden]) li, section:not([hidden]) h1, section:not([hidden]) h2, section:not([hidden]) h3, section:not([hidden]) label, section:not([hidden]) .btn, section:not([hidden]) .pill, .top a, .top small, footer p, footer a, .tabbar a, .babnav a')) {
    if (!e.offsetParent || !e.textContent.trim()) continue; const st = getComputedStyle(e); if (getComputedStyle(e).backgroundImage.includes('gradient') && e.closest('.top,footer')) { }
    const r = cr(st.color, bgOf(e)), big = parseFloat(st.fontSize) >= 24 || (parseFloat(st.fontSize) >= 18.6 && +st.fontWeight >= 700);
    if (r < (big ? 3 : 4.5)) bad.push(e.tagName + '.' + e.className + ' "' + e.textContent.trim().slice(0, 30) + '" ' + r.toFixed(2)) }
  return bad });
for (const [w, h, n] of [[390, 844, 'hp'], [1280, 860, 'pc']]) {
  const c = await b.newContext({ viewport: { width: w, height: h } }); const p = await c.newPage();
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/api\/|404/.test(m.text())) errs.push(m.text()) });
  await p.goto(URL0); await p.waitForTimeout(900);
  ok(n, 'Tema bawaan Kayu aktif tanpa pengaturan', await p.evaluate(() => document.documentElement.dataset.theme) === 'kayu');
  ok(n, 'Warna latar dan kepala dari palet', await p.evaluate(() => getComputedStyle(document.body).backgroundColor) === 'rgb(244, 236, 227)' && (await p.evaluate(() => getComputedStyle(document.querySelector('.top')).backgroundImage)).includes('rgb(62, 54, 46)'));
  ok(n, 'Logo berganti: papan cokelat, serat kayu tampil, daun bergoyang', await p.evaluate(() => { const s = document.querySelector('.brand svg'); return getComputedStyle(s.querySelector('.lg-bg')).fill === 'rgb(134, 93, 54)' && getComputedStyle(s.querySelector('.lg-ky')).display !== 'none' && getComputedStyle(s.querySelector('.lg-leaf')).animationName === 'sway' }));
  ok(n, 'Ilustrasi pembuka: lampu, jendela, dan serat meja beranimasi', await p.evaluate(() => getComputedStyle(document.querySelector('.glow')).animationName === 'glow' && getComputedStyle(document.querySelector('.beam')).animationName === 'beam' && getComputedStyle(document.querySelector('.a-sun')).display === 'none'));
  ok(n, 'Bilah peramban dan ikon tab ikut warna Kayu', await p.evaluate(() => document.querySelector('meta[name=theme-color]').content === '#3E362E' && document.getElementById('favi').href.includes('865D36')));
  ok(n, 'Footer menampilkan edisi Kayu', (await p.textContent('footer')).includes('6.1.0 edisi Kayu'));
  const bad0 = await contrast(p); ok(n, 'Kontras teks halaman pembuka minimal 4,5:1 (3:1 untuk teks besar)', bad0.length === 0, bad0.slice(0, 5).join(' | '));
  await p.screenshot({ path: OUT + n + '_mulai.png', fullPage: n === 'pc' });
  await p.click('#wlNext'); await p.waitForTimeout(300);
  for (const hh of ['hari', 'buku', 'label', 'kelas', 'harian', 'tekstur', 'data', 'panduan']) {
    await p.evaluate(x => location.hash = x, hh); await p.waitForTimeout(250);
    const bad = await contrast(p); ok(n, `Kontras teks halaman ${hh}`, bad.length === 0, bad.slice(0, 5).join(' | '));
    if (['hari', 'buku', 'label'].includes(hh)) await p.screenshot({ path: OUT + n + '_' + hh + '.png', fullPage: true })
  }
  ok(n, 'Tombol tema dari Kayu menawarkan Terang', (await p.textContent('#themeLbl')) === 'Terang');
  await p.click('#themeBtn'); await p.waitForTimeout(150);
  ok(n, 'Ganti ke Terang: tema hijau asli kembali', await p.evaluate(() => document.documentElement.dataset.theme) === 'light' && await p.evaluate(() => getComputedStyle(document.querySelector('.brand .lg-bg')).fill) === 'rgb(4, 102, 112)');
  await p.click('#themeBtn'); await p.waitForTimeout(150); await p.click('#themeBtn'); await p.waitForTimeout(150);
  ok(n, 'Siklus Terang, Gelap, lalu kembali ke Kayu dan tersimpan', await p.evaluate(() => document.documentElement.dataset.theme) === 'kayu' && await p.evaluate(() => localStorage.getItem('pulih_theme')) === '"kayu"');
  await c.close() }
const rc = await b.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' }); const rp = await rc.newPage(); await rp.goto(URL0); await rp.waitForTimeout(600);
ok('gerak', 'Gerak dikurangi: animasi logo dan ilustrasi berhenti', await rp.evaluate(() => ['.lg-leaf', '.glow', '.beam'].every(s => getComputedStyle(document.querySelector(s)).animationName === 'none')));
ok('umum', 'Tanpa galat JavaScript', errs.length === 0, errs.join(' | '));
await b.close();
fs.writeFileSync(new URL('./hasil-kayu.json', import.meta.url), JSON.stringify(res, null, 1));
const f = res.filter(r => !r.pass).length; console.log(`${res.length - f} lulus, ${f} gagal dari ${res.length} uji`);
