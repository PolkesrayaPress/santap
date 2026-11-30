// Uji otomatis SANTAP v6 (Playwright + Chrome). Jalankan: node tests/run.mjs  (server dist di 127.0.0.1:8765)
import { createRequire } from 'module';
import fs from 'fs';
const require = createRequire('/home/claude/.npm-global/lib/node_modules/@playwright/mcp/');
const { chromium } = require('playwright-core');
const URL0 = 'http://127.0.0.1:8765/';
const OUT = new URL('./shots/', import.meta.url).pathname; fs.mkdirSync(OUT, { recursive: true });
const res = []; let fail = 0;
const ok = (mod, name, cond, info = '') => { res.push({ mod, name, pass: !!cond, info: String(info).slice(0, 200) }); if (!cond) { fail++; console.log('GAGAL', mod, name, info) } };
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, permissions: ['clipboard-read', 'clipboard-write'], acceptDownloads: true });
const p = await ctx.newPage();
const errs = [], ext = [];
p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/api\/(label|chat)\.php/.test(m.text()) && !/404/.test(m.text())) errs.push(m.text()) });
p.on('request', r => { if (!r.url().startsWith(URL0) && !r.url().startsWith('data:') && !r.url().startsWith('blob:')) ext.push(r.url()) });
const ROMA = {"versi": "santap-label-2", "nama_produk": "Roma Malkist", "jenis": "pangan_padat", "basis": "per_sajian", "takaran_saji": 21, "satuan_takaran": "g", "sajian_per_kemasan": 6, "inti": {"energi_kkal": 100, "energi_dari_lemak_kkal": 35, "lemak_total_g": 3.5, "lemak_jenuh_g": 2, "lemak_trans_g": null, "kolesterol_mg": null, "protein_g": 2, "karbohidrat_total_g": 14, "serat_pangan_g": null, "gula_g": 1, "natrium_mg": 125, "garam_g": null}, "gizi": [{"zat": "Energi total", "nilai": 100, "satuan": "kkal", "akg_persen": 5}, {"zat": "Energi dari lemak", "nilai": 35, "satuan": "kkal", "akg_persen": null}, {"zat": "Karbohidrat total", "nilai": 14, "satuan": "g", "akg_persen": 4}, {"zat": "Vitamin B1", "nilai": null, "satuan": null, "akg_persen": 20}, {"zat": "Vitamin B2", "nilai": null, "satuan": null, "akg_persen": 10}, {"zat": "Vitamin B6", "nilai": null, "satuan": null, "akg_persen": 20}, {"zat": "Vitamin B12", "nilai": null, "satuan": null, "akg_persen": 20}], "komposisi": null, "alergen": {"mengandung": null, "dapat_mengandung": null}, "klaim": [], "status": {"nama_produk": "terbaca", "takaran_saji": "terbaca", "tabel_gizi": "terbaca", "volume_saji_ml": "tidak_relevan", "garam_g": "tidak_relevan", "komposisi": "tidak_terlihat", "alergen": "tidak_terlihat", "petunjuk_penyajian": "tidak_terlihat"}, "foto_tambahan": ["komposisi", "bagian depan kemasan"]};
const ls = k => p.evaluate(k => JSON.parse(localStorage.getItem('pulih_' + k) || 'null'), k);
const go = async h => { await p.evaluate(h => { location.hash = h }, h); await p.waitForTimeout(150) };
await p.goto(URL0); await p.waitForTimeout(800);
ok('Pembuka', 'Pertama kali dibuka: halaman pembuka tampil', await p.isVisible('#mulai') && await p.isHidden('.tabbar'));
await p.screenshot({ path: OUT + 'hp_mulai.png', fullPage: true });
await p.click('#mulai a[href="#hari"]'); await p.waitForTimeout(300);
ok('Pembuka', 'Setelah memilih, langsung ke Hari ini dan tercatat sudah dilihat', await p.isVisible('#hari') && (await ls('welcomed')) === true);
await p.goto(URL0); await p.waitForTimeout(600);
ok('Pembuka', 'Pembukaan berikutnya dari alamat utama tetap menampilkan pembuka', await p.isVisible('#mulai'));
await p.goto(URL0 + '#kelas'); await p.reload(); await p.waitForTimeout(500);
ok('Pembuka', 'Dibuka dari alamat #kelas: pembuka tetap tampil dan tombol kedua mengantar ke Kelas', await p.isVisible('#mulai') && (await p.getAttribute('#wlNext', 'href')) === '#kelas');
await p.click('#wlNext'); await p.waitForTimeout(300);
ok('Pembuka', 'Tombol Lanjut ke halaman terakhir membuka Kelas', await p.isVisible('#kelas'));
await p.goto(URL0 + '#hari'); await p.reload(); await p.waitForTimeout(500); await p.click('#wlNext'); await p.waitForTimeout(300);
await p.screenshot({ path: OUT + 'hp_hari_kosong.png', fullPage: true });
const today = await p.evaluate(() => { const d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10) });
const addD = (s, n) => { const d = new Date(s + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10) };

/* ---- Audit 1: antropometri ---- */
const calc = await p.evaluate(() => { const S = window.__santap; return { mul: S.BB.mulyasari({ jk: 'L', lila: 28 }), gib: S.BB.gibson({ jk: 'L', lila: 28 }), useG: S.usable('gibson'), useM: S.usable('mulyasari'), k2505: S.kemenkes(25.05)[0], k25: S.kemenkes(25)[0], ap30: S.asiapas(30)[0], ap2999: S.asiapas(29.99)[0] } });
ok('Audit-1', 'Mulyasari L LILA 28 = 65,63 kg', Math.abs(calc.mul - 65.631) < 0.01, calc.mul);
ok('Audit-1', 'Gibson tidak boleh dipakai sebagai angka utama', calc.useG === false && calc.useM === true);
ok('Audit-1', 'IMT tanpa celah (25,05 dan 30)', calc.k2505 === 'Gemuk tingkat ringan' && calc.k25 === 'Normal' && calc.ap30 === 'Obesitas II' && calc.ap2999 === 'Obesitas I', JSON.stringify(calc));
await go('ukur');
const opts = await p.$$eval('#mBB option', o => o.map(x => x.value)), optsT = await p.$$eval('#mTB option', o => o.map(x => x.value));
ok('Audit-1', 'Formula belum diverifikasi tersembunyi tanpa mode peneliti', !opts.includes('gibson') && !opts.includes('wirawan') && !optsT.includes('julia') && opts.includes('mulyasari'), opts.join(','));
await p.fill('#f_inBB_lila', '28'); await p.waitForTimeout(100);
let est = await p.evaluate(() => window.__santap.est);
ok('Audit-1', 'Angka utama BB = Mulyasari, bukan rata-rata', Math.abs(est.bb - 65.631) < 0.01 && est.bbK === 'mulyasari', est.bb);
ok('Audit-1', 'Ketidakpastian SEE tampil', (await p.textContent('#outBB')).includes('SEE 4,90 kg'));
await p.check('#expert'); await p.waitForTimeout(100);
est = await p.evaluate(() => window.__santap.est);
ok('Audit-1', 'Mode peneliti: Gibson hanya pembanding', (await p.textContent('#outBB')).includes('Pembanding') && Math.abs(est.bb - 65.631) < 0.01);
await p.selectOption('#mTB', 'julia'); await p.waitForTimeout(100);
est = await p.evaluate(() => window.__santap.est);
ok('Audit-1', 'Formula TB belum diverifikasi: tidak ada angka utama, IMT tidak dihitung', est.tb === null && est.imt === null);
await p.selectOption('#mTB', 'fatmahTL'); await p.uncheck('#expert'); await p.waitForTimeout(100);
est = await p.evaluate(() => window.__santap.est);
ok('Audit-1', 'IMT dihitung dari formula yang boleh dipakai', est.imt > 0 && est.tbK === 'fatmahTL', est.imt);
await p.fill('#f_inBB_lila', '275'); await p.waitForTimeout(100);
ok('Audit-1', 'LILA dalam mm ditolak dengan pesan', (await p.textContent('#outBB')).includes('milimeter'));
await p.fill('#f_inBB_lila', '28'); await p.waitForTimeout(100);
await p.click('#bbToLog'); await p.waitForTimeout(100);
let w = await ls('weights');
ok('P1', 'Simpan BB perkiraan ke catatan berat ditandai perkiraan', w && w.length === 1 && w[0].src === 'est');
await p.screenshot({ path: OUT + 'hp_bab1.png', fullPage: true });

/* ---- Audit 2: IDDSI ---- */
await go('tekstur');
ok('Audit-2', 'Status awal: level dimatikan', await p.isDisabled('#lv'));
await p.selectOption('#rxStatus', 'recorded'); await p.selectOption('#lv', '5'); await p.selectOption('#cair', '2'); await p.click('#saveLv'); await p.waitForTimeout(100);
let rx = await ls('rx');
ok('Audit-2', 'Tanpa penetap dan tanggal: tidak tersimpan sebagai "dicatat"', !rx || rx.status !== 'recorded', JSON.stringify(rx));
ok('Audit-2', 'Pesan galat tampil', (await p.textContent('#lvMsg')).includes('menetapkan'));
await p.fill('#lvBy', 'Ahli Gizi Contoh'); await p.fill('#lvDate', addD(today, 1)); await p.click('#saveLv'); await p.waitForTimeout(100);
ok('Audit-2', 'Tanggal masa depan ditolak', (await p.textContent('#lvMsg')).includes('masa depan'));
await p.fill('#lvDate', today); await p.fill('#minTarget', '8'); await p.fill('#naLim', '1500'); await p.fill('#alg', 'susu'); await p.click('#saveLv'); await p.waitForTimeout(100);
rx = await ls('rx');
ok('Audit-2', 'Rencana dicatat dengan penetap dan tanggal', rx.status === 'recorded' && rx.lv === '5' && rx.cair === '2' && rx.by === 'Ahli Gizi Contoh');
const lvText = await p.textContent('#lvOut');
ok('Audit-2', 'Kalimat obat mengikuti dokter atau apoteker', lvText.includes('dokter atau apoteker') && !lvText.includes('termasuk kuah dan obat cair'));
await p.fill('#minTarget', '0'); await p.click('#saveLv'); await p.waitForTimeout(100);
ok('Audit-2', 'Target minum di luar batas ditolak', (await p.textContent('#lvMsg')).includes('Target minum'));
await p.fill('#minTarget', '8');
await p.selectOption('#rxStatus', 'confirm'); await p.click('#saveLv'); await p.waitForTimeout(100);
await go('hari');
ok('Audit-2', 'Hari ini menandai "perlu konfirmasi"', (await p.textContent('#tPlan')).includes('Perlu konfirmasi'));
await go('tekstur'); await p.selectOption('#rxStatus', 'recorded'); await p.click('#saveLv'); await p.waitForTimeout(100);

/* ---- P1: Hari ini dan harian ---- */
await go('hari');
await p.click('#tDrinkAdd'); await p.click('#tDrinkAdd'); await p.click('#tDrinkAdd'); await p.click('#tDrinkUndo'); await p.waitForTimeout(100);
let dr = await ls('drink');
ok('P1', 'Minum: tambah 3, batal 1 = 2 gelas', dr && dr[today] === 2, JSON.stringify(dr));
ok('P1', 'Hari ini menampilkan target dari Bab 2', (await p.textContent('#tDrinkNum')).includes('/ 8'));
await p.click('[data-meal="Pagi"][data-sisa="25"]'); await p.waitForTimeout(100);
let meals = await ls('meals');
ok('P1', 'Catat sisa makan pagi dari Hari ini', meals.some(m => m.d === today && m.t === 'Pagi' && m.s === 25));
await p.click('[data-unmeal="Pagi"]'); await p.waitForTimeout(100);
meals = await ls('meals');
ok('P1', 'Ubah (batal) sisa makan', !meals.some(m => m.d === today && m.t === 'Pagi'));
await p.click('[data-meal="Pagi"][data-sisa="0"]');
await p.click('[data-toral="p"]'); await p.waitForTimeout(100);
let oral = await ls('oral');
ok('P1', 'Perawatan mulut pagi tercatat', oral[today] && oral[today].p === true);
await p.screenshot({ path: OUT + 'hp_hari_isi.png', fullPage: true });
await go('harian');
await p.fill('#wDate', addD(today, -7)); await p.fill('#wKg', '60'); await p.click('#wAdd'); await p.waitForTimeout(80);
await p.fill('#wDate', today); await p.fill('#wKg', '59'); await p.click('#wAdd'); await p.waitForTimeout(80);
await p.fill('#wKg', '300'); await p.click('#wAdd'); await p.waitForTimeout(80);
ok('P1', 'Berat di luar batas ditolak', (await p.textContent('#wMsg')).includes('20 dan 250'));
const ws = await p.evaluate(() => window.__santap.weightStats());
ok('P1', 'Perubahan berat hanya dari timbang (minus 1 kg, perkiraan diabaikan)', ws.n === 2 && Math.abs(ws.dPrev + 1) < 1e-9, JSON.stringify(ws));
ok('P1', 'Grafik berat tampil dengan dua jenis titik', (await p.innerHTML('#wChart')).includes('<circle') && (await p.innerHTML('#wChart')).includes('<path'));
await p.click('#hOral [data-oral="s"]'); await p.waitForTimeout(80);
oral = await ls('oral');
ok('P1', 'Perawatan mulut siang dari Bab 5', oral[today].s === true);
await p.screenshot({ path: OUT + 'hp_bab5.png', fullPage: true });

/* ---- P5: kontrol ---- */
await go('kontrol');
await p.click('#vAdd'); await p.waitForTimeout(50);
ok('P5', 'Jadwal tanpa tanggal ditolak', (await p.textContent('#vMsg')).includes('tanggal'));
await p.fill('#vDate', addD(today, 4)); await p.fill('#vTime', '09:30'); await p.fill('#vPlace', 'Poli Gizi, RS Contoh'); await p.fill('#vWho', 'ahli gizi');
await p.click('#vQIdeas button >> nth=0'); await p.click('#vAdd'); await p.waitForTimeout(100);
const vis = await ls('visits');
ok('P5', 'Jadwal kontrol tersimpan dengan pertanyaan', vis.length === 1 && vis[0].qs.length === 1);
const [dl] = await Promise.all([p.waitForEvent('download'), p.click('[data-ics]')]);
const ics = fs.readFileSync(await dl.path(), 'utf8');
ok('P5', 'File kalender .ics valid', ics.startsWith('BEGIN:VCALENDAR') && ics.includes('DTSTART:' + addD(today, 4).replace(/-/g, '') + 'T093000') && ics.includes('DTEND:' + addD(today, 4).replace(/-/g, '') + 'T103000') && ics.includes('LOCATION:Poli Gizi\\, RS Contoh') && ics.includes('TRIGGER:-P1D') && ics.includes('\r\n'), ics.slice(0, 160));
const sum = await p.textContent('#sum');
ok('P5', 'Ringkasan memuat rencana, minum, mulut, berat, kontrol', ['Status rencana: Rencana telah dicatat', 'Minum 7 hari', 'Perawatan mulut', 'Berat badan hasil timbang', 'PERKIRAAN', 'Kontrol berikutnya', 'Formula belum diverifikasi tidak dicantumkan'].every(s => sum.includes(s)), sum.slice(0, 200));
ok('P5', 'Ringkasan tanpa em-dash', !sum.includes('\u2014'));
await go('hari');
ok('P5', 'Hari ini menampilkan kontrol berikutnya', (await p.textContent('#tVisit')).includes('Poli Gizi'));

/* ---- P3: vitamin K ---- */
await go('harian');
ok('P3', 'Vitamin K tersembunyi tanpa warfarin', await p.isHidden('#hrVitK'));
await go('tekstur'); await p.check('#warfarin'); await p.click('#saveLv'); await p.waitForTimeout(100);
await go('harian');
ok('P3', 'Vitamin K muncul bila warfarin dicentang', await p.isVisible('#hrVitK'));
await p.fill('#vkN', '2'); await p.click('#vkSave'); await p.fill('#vkN', '12'); await p.click('#vkSave'); await p.waitForTimeout(80);
const vk = await ls('vitk');
ok('P3', 'Porsi tersimpan, nilai di luar batas ditolak', vk[today] === 2 && (await p.textContent('#vkMsg')).includes('0 sampai 10'));
ok('P3', 'Tidak ada saran dosis', (await p.textContent('#hrVitK')).includes('tidak mengatur dosis'));

/* ---- P6: menu ---- */
await go('menu');
await p.selectOption('#ideaLv', '5'); await p.waitForTimeout(50);
await p.click('[data-idea="0"]'); await p.waitForTimeout(50);
ok('P6', 'Persetujuan wajib nama ahli gizi', (await p.textContent('#menuMsg')).includes('nama ahli gizi'));
await p.fill('#ideaBy', 'Bu Yetti'); await p.click('[data-idea="0"]'); await p.waitForTimeout(80);
rx = await ls('rx');
ok('P6', 'Ide masuk daftar disetujui dengan nama dan tanggal', rx.menu.includes('Nasi tim ayam cincang lembap (disetujui Bu Yetti'));
await p.selectOption('#ideaLv', '4'); await p.waitForTimeout(50);
ok('P6', 'Ide beda level tidak bisa disetujui', await p.isDisabled('[data-idea="0"]'));
const planOpts = await p.$$eval('#pl_0-Pagi option', o => o.map(x => x.textContent));
ok('P6', 'Rencana mingguan hanya dari menu disetujui', planOpts.length === 2 && planOpts[1].startsWith('Nasi tim'), planOpts.join('|'));
await p.selectOption('#pl_0-Pagi', { index: 1 }); await p.waitForTimeout(50);
ok('P6', 'Pilihan rencana tersimpan', Object.values((await ls('plan')).cells).length === 1);
ok('P6', 'Tidak ada angka gizi di ide hidangan', !(await p.textContent('#ideaList')).match(/\d+\s*(kkal|kcal|g protein)/i));

/* ---- Bab 4: label ---- */
await go('label');
await p.fill('#lbNm', 'Biskuit uji'); await p.fill('#lbSaji', '30'); await p.fill('#lbNa', '150'); await p.fill('#lbComp', 'Tepung terigu, gula, susu bubuk, natrium benzoat'); await p.waitForTimeout(80);
const lb = await p.textContent('#lbOut');
ok('Bab4', 'Pantangan pasien terdeteksi', lb.includes('pantangan pasien'));
ok('Bab4', 'Persen batas natrium dihitung', lb.includes('10% dari batas natrium'), lb.slice(0, 300));
ok('Bab4', 'Alergen gluten dan susu terdeteksi', lb.includes('Serealia mengandung gluten') && lb.includes('Susu'));
await p.fill('#byoJson', '{"versi":"pulih-label-1","nama_produk":"Teh uji","jenis":"minuman_siap_minum","basis":"per_sajian","takaran_saji":200,"volume_saji_ml":200,"gula_g":"6,5","natrium_mg":-5,"lemak_total_g":0}');
await p.click('#byoFill'); await p.waitForTimeout(80);
ok('Bab4', 'JSON AI: angka negatif dibuang, simpan terkunci sampai dicocokkan', (await p.inputValue('#lbNa')) === '' && await p.isDisabled('#lbSave') && (await p.inputValue('#lbS')) === '6.5', await p.inputValue('#lbNa') + '/' + await p.inputValue('#lbS'));
await p.check('#lbVf'); await p.waitForTimeout(50);
ok('Bab4', 'Setelah dicocokkan, simpan aktif', await p.isEnabled('#lbSave'));

/* ---- 6.1: fungsi baca NutriBestie lengkap ---- */
ok('Bab4-NB', 'Prompt baca label versi 2 memuat empat status dan semua bagian', (await p.textContent('#byoPrompt')).includes('santap-label-2') && (await p.textContent('#byoPrompt')).includes('tidak_terlihat') && (await p.textContent('#byoPrompt')).includes('dapat_mengandung') && (await p.textContent('#byoPrompt')).includes('akg_persen'));
await p.fill('#byoJson', JSON.stringify(ROMA)); await p.click('#byoFill'); await p.waitForTimeout(120);
const rm = await p.textContent('#lbOut'), rmsg = await p.textContent('#phMsg');
ok('Bab4-NB', 'JSON v2 (Roma Malkist): energi, karbohidrat, natrium terisi', (await p.inputValue('#lbE')) === '100' && (await p.inputValue('#lbK')) === '14' && (await p.inputValue('#lbNa')) === '125' && (await p.inputValue('#lbSaji')) === '21');
ok('Bab4-NB', 'Vitamin dan %AKG tampil di tabel gizi lengkap', rm.includes('Tabel gizi lengkap dari foto (7 baris') && rm.includes('Vitamin B12') && rm.includes('20%'));
ok('Bab4-NB', 'Bagian yang tidak ada di foto tidak dianggap gagal membaca', rm.includes('Tidak ada di foto') && rmsg.includes('bukan kegagalan membaca') && rmsg.includes('komposisi, bagian depan kemasan'));
ok('Bab4-NB', 'Pesan hasil baca terlihat walau tanpa server', await p.isVisible('#phMsg .note'));
ok('Bab4-NB', 'Tanpa komposisi: NOVA belum bisa dinilai', rm.includes('Belum bisa dinilai'));
await p.selectOption('#lbType', 'B'); await p.fill('#lbSaji', '20'); await p.fill('#lbS', '5'); await p.fill('#lbF', '0.4'); await p.fill('#lbNa', '20');
await p.fill('#lbComp', 'Tepung terigu, gula, sirup glukosa, maltodekstrin, minyak nabati, pengemulsi lesitin kedelai, perisa vanili, pemanis sukralosa (INS 955).');
await p.fill('#lbDecl', 'Mengandung gandum dan kedelai.'); await p.fill('#lbMay', 'Dapat mengandung kacang tanah.');
await p.fill('#lbClaim', 'Rendah gula\nTanpa penambahan gula\nBebas lemak\nTinggi kalsium\nLebih rendah gula 30%'); await p.waitForTimeout(150);
const nb = await p.textContent('#lbOut');
ok('Bab4-NB', 'Gula dan pemanis: tiga kelompok dipisahkan', nb.includes('Gula dan pemanis') && /Gula atau pemanis berbasis gula:\s*gula, glukosa/.test(nb) && nb.includes('Sukralosa') && /bukan otomatis gula\):\s*maltodekstrin/.test(nb), nb.slice(nb.indexOf('Gula dan pemanis'), nb.indexOf('Gula dan pemanis') + 400));
ok('Bab4-NB', 'Alergen: mengandung dan dapat mengandung dibedakan', nb.includes('Kemasan menyatakan: Mengandung gandum') && nb.includes('Dapat mengandung (kontaminasi silang)') && nb.includes('Kacang tanah'));
ok('Bab4-NB', 'NOVA: penanda formulasi industri terdeteksi', nb.includes('Konsisten dengan NOVA 4') && nb.includes('perisa') && nb.includes('maltodekstrin'));
const cls = await p.$$eval('#lbOut ul.claims li', l => l.map(x => x.textContent));
ok('Bab4-NB', 'Klaim "Rendah gula" diuji per 100 g: 25 g melebihi batas 5 g', cls[0].includes('Tidak sesuai') && cls[0].includes('25 g/100 g') && cls[0].includes('batas 5 g/100 g'), cls[0]);
ok('Bab4-NB', 'Klaim "Tanpa penambahan gula" bertentangan dengan gula di komposisi', cls[1].includes('Tidak sesuai') && cls[1].includes('gula'), cls[1]);
ok('Bab4-NB', 'Klaim "Bebas lemak": 2 g/100 g melebihi batas 0,5 g', cls[2].includes('Tidak sesuai') && cls[2].includes('2 g/100 g') && cls[2].includes('0,5 g/100 g'), cls[2]);
ok('Bab4-NB', 'Klaim sumber vitamin/mineral dan perbandingan tidak dipaksakan', cls[3].includes('Belum bisa dipastikan') && cls[4].includes('Belum bisa dipastikan') && cls[4].includes('pembanding'));
ok('Bab4-NB', 'Ringkasan "Yang paling perlu diperhatikan" tampil', nb.includes('Yang paling perlu diperhatikan') && nb.includes('tidak sesuai angka label'));
ok('Bab4-NB', 'JSON lama (pulih-label-1) dengan pernyataan gabungan tetap dipisah', await p.evaluate(() => { const o = window.__santap.cleanLabel({ versi: 'pulih-label-1', pernyataan_alergen: 'Mengandung susu. Dapat mengandung kacang.' }); return o.alergen.mengandung === 'Mengandung susu.' && o.alergen.dapat_mengandung === 'Dapat mengandung kacang.' }));

/* ---- P7 dan P4: kelas, cek diri ---- */
await go('kelas');
await p.click('details[data-mod="m1"] summary');
const MQ = await p.evaluate(() => window.__santap.MODS.map(m => ({ id: m.id, n: m.q.length, ans: m.q.map(q => q[2]), opts: m.q.map(q => q[1].length) })));
ok('P7', 'Setiap materi kelas berisi minimal 10 soal', MQ.length === 6 && MQ.every(m => m.n >= 10));
const answer = async (m, wrong) => { for (let i = 0; i < m.n; i++) { const v = i < wrong ? (m.ans[i] + 1) % m.opts[i] : m.ans[i]; await p.check(`input[name="${m.id}_${i}"][value="${v}"]`); } };
await answer(MQ[0], 2);
await p.click('form[data-quiz="m1"] button[type=submit]'); await p.waitForTimeout(100);
const cl = await ls('class');
ok('P7', 'Kuis 8 dari 10 benar menandai materi selesai', cl && cl.m1 && cl.m1.done === true);
ok('P7', 'Umpan balik tetap tampil setelah dirender ulang', (await p.textContent('form[data-quiz="m1"]')).includes('8 dari 10 benar'));
await p.click('details[data-mod="m2"] summary');
await answer(MQ[1], 3);
await p.click('form[data-quiz="m2"] button[type=submit]'); await p.waitForTimeout(100);
ok('P7', 'Kuis 7 dari 10 benar tidak menandai selesai, kunci jawaban ditampilkan', !(await ls('class')).m2.done && (await p.textContent('form[data-quiz="m2"]')).includes('Jawaban yang benar'));
const keysBefore = await p.evaluate(() => Object.keys(localStorage).sort().join(','));
await p.check('input[name="cd0"][value="2"]'); await p.check('input[name="cd3"][value="0"]'); await p.click('#cdForm button[type=submit]'); await p.waitForTimeout(80);
const cd = await p.textContent('#cdOut');
ok('P4', 'Cek diri memberi saran tanpa skor', cd.includes('bergantian jaga malam') && cd.includes('Healing119') && !/skor\s*\d|\d+\s*poin/i.test(cd));
ok('P4', 'Jawaban cek diri tidak disimpan', (await p.evaluate(() => Object.keys(localStorage).sort().join(','))) === keysBefore);

/* ---- Bab 7: tanya ---- */
await go('tanya');
await p.fill('#chatIn', 'Ayah tiba-tiba bicara pelo, boleh minum susu?'); await p.click('#chatSend'); await p.waitForTimeout(80);
ok('Bab7', 'Kata darurat langsung diarahkan ke IGD tanpa AI', (await p.textContent('#chatLog')).includes('IGD'));
await p.fill('#chatIn', 'Apa itu maltodekstrin?'); await p.click('#chatCopy'); await p.waitForTimeout(150);
const clip = await p.evaluate(() => navigator.clipboard.readText());
ok('Bab7', 'Salin untuk AI saya memuat aturan NutriBestie dan pertanyaan', clip.includes('NUTRIBESTIE') && clip.includes('maltodekstrin'));
ok('Bab7', 'Tanpa server, kotak tanya otomatis tersembunyi', await p.isHidden('#chatSrv'));

/* ---- Audit 4: data ---- */
await go('data');
const [dl2] = await Promise.all([p.waitForEvent('download'), p.click('#expBtn')]);
const bak = JSON.parse(fs.readFileSync(await dl2.path(), 'utf8'));
ok('Audit-4', 'Cadangan berisi data, tanpa kode akses', bak.app === 'SANTAP' && bak.data.rx && bak.data.weights && !('code' in bak.data));
const badFile = '/tmp/santap_bad.json'; fs.writeFileSync(badFile, JSON.stringify({ app: 'SANTAP', data: { rx: [], hacker: 1 } }));
await p.setInputFiles('#impIn', badFile); await p.waitForTimeout(250);
ok('Audit-4', 'File cadangan tidak valid ditolak', (await p.textContent('#impMsg')).length > 5 && (await ls('rx')).status === 'recorded', await p.textContent('#impMsg'));
const goodFile = '/tmp/santap_good.json'; fs.writeFileSync(goodFile, JSON.stringify(bak));
await p.click('#wipe'); await p.waitForTimeout(50);
ok('Audit-4', 'Hapus perlu dua kali tekan', (await ls('rx')) !== null);
await Promise.all([p.waitForNavigation(), p.click('#wipe')]); await p.waitForTimeout(500);
ok('Audit-4', 'Hapus semua data berhasil', (await ls('rx')) === null && (await ls('weights')) === null);
await go('data');
await Promise.all([p.waitForNavigation(), p.setInputFiles('#impIn', goodFile)]); await p.waitForTimeout(500);
ok('Audit-4', 'Pulihkan cadangan mengembalikan data', (await ls('rx')).status === 'recorded' && (await ls('weights')).length === 3);
ok('Audit-4', 'Tidak ada permintaan ke host luar (termasuk Google Fonts)', ext.length === 0, ext.join(' '));

/* ---- NPO ---- */
await go('tekstur'); await p.check('#oralNo'); await p.waitForTimeout(50);
ok('Audit-2', 'NPO mematikan pilihan level', await p.isDisabled('#lv') && await p.isDisabled('#minTarget'));
await p.click('#saveLv'); await p.waitForTimeout(100);
await go('hari');
ok('Audit-2', 'NPO: Hari ini menyembunyikan minum dan tombol makan', await p.isVisible('#tNpo') && await p.isHidden('#tDrinkCard') && (await p.$$('[data-meal]')).length === 0);
ok('Audit-2', 'NPO: perawatan mulut tetap ada', (await p.$$('[data-toral]')).length === 3);
await p.screenshot({ path: OUT + 'hp_hari_npo.png', fullPage: true });
await go('menu');
ok('Audit-2', 'NPO: menu dimatikan', await p.isVisible('#mnNpo') && await p.isDisabled('#pl_0-Pagi'));
await go('tekstur'); await p.check('#oralYes'); await p.selectOption('#rxStatus', 'recorded'); await p.selectOption('#lv', '5'); await p.selectOption('#cair', '2'); await p.fill('#minTarget', '8'); await p.click('#saveLv'); await p.waitForTimeout(100);
ok('Audit-2', 'Kembali ke lewat mulut tersimpan', (await ls('rx')).oral === 'oral' && (await ls('rx')).lv === '5');

/* ---- Navigasi dan tampilan ---- */
await go('ukur');
ok('Layout', 'Tab bab tampil di halaman bab', await p.isVisible('.babnav') && (await p.getAttribute('.babnav a[href="#ukur"]', 'aria-current')) === 'page');
await go('panduan');
ok('Layout', 'Tab bab tersembunyi di halaman informasi', await p.isHidden('.babnav'));
ok('Panduan', 'Panduan memuat daftar isi, 17 bagian, dan istilah', (await p.$$('#panduan h2[id^="pd-"]')).length === 18 && (await p.textContent('#panduan')).includes('Nutri-Level'));
await go('pd-faq'); await p.waitForTimeout(100);
ok('Layout', 'Tautan ke subbagian membuka halaman induknya', await p.isVisible('#pd-faq'));
await go('cekDiri'); await p.waitForTimeout(100);
ok('Layout', 'Tautan Cek diri membuka Bab 6', await p.isVisible('#cekDiri'));
const ov = await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
ok('Layout', 'HP 390: tidak ada geser ke samping', !ov);
await p.click('#sosBtn'); await p.waitForTimeout(50);
ok('Layout', 'Tombol Darurat menampilkan SeGeRa Ke RS', await p.isVisible('#sosPanel') && (await p.textContent('#sosPanel')).includes('119'));
await p.click('#sosBtn');
const overflow = [];
for (const h of ['hari', 'buku', 'ukur', 'tekstur', 'menu', 'label', 'harian', 'kelas', 'tanya', 'kontrol', 'panduan', 'keamanan', 'data', 'formula', 'tentang', 'riwayat']) { await go(h); await p.waitForTimeout(120); if (await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)) overflow.push(h); await p.screenshot({ path: OUT + `hp_${h}.png`, fullPage: h !== 'panduan' }) }
ok('Layout', 'HP 390: semua halaman tanpa geser ke samping', overflow.length === 0, overflow.join(','));
await go('hari');
const small = await p.evaluate(() => [...document.querySelectorAll('button,a.btn,.tabbar a,.qbtn')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.height < 43.5 }).map(e => e.textContent.trim().slice(0, 20)));
ok('Aksesibilitas', 'Semua tombol yang terlihat setinggi minimal 44 px', small.length === 0, small.join(' | '));
const unl = await p.evaluate(() => [...document.querySelectorAll('input:not([type=hidden]),select,textarea')].filter(e => !(e.labels && e.labels.length) && !e.getAttribute('aria-label')).map(e => e.id || e.name));
ok('Aksesibilitas', 'Semua isian punya label', unl.length === 0, unl.join(','));

/* ---- Luring (PWA) ---- */
await p.evaluate(() => navigator.serviceWorker.ready); await p.waitForTimeout(800);
const ctrl = await p.evaluate(async () => { await navigator.serviceWorker.ready; return (await caches.keys()).some(k => k.startsWith('santap-')) });
ok('P2', 'Service worker aktif dan cache terisi', ctrl);
await p.reload(); await p.waitForTimeout(600);
await ctx.setOffline(true);
await p.reload(); await p.waitForTimeout(800);
ok('P2', 'Saat luring halaman pembuka tetap tampil', await p.isVisible('#mulai'));
await p.click('#wlNext'); await p.waitForTimeout(300);
ok('P2', 'Aplikasi terbuka saat luring', (await p.textContent('#hari h1')).includes('Hari ini'));
ok('P2', 'Penanda Luring tampil', await p.isVisible('#netChip'));
ok('P2', 'Huruf tetap termuat saat luring', await p.evaluate(async () => { await document.fonts.ready; return document.fonts.check('16px "Atkinson Hyperlegible"') && [...document.fonts].some(f => f.family.includes('Atkinson') && f.status === 'loaded') }));
await p.click('#tDrinkAdd'); await p.waitForTimeout(80);
ok('P2', 'Mencatat tetap bisa saat luring', (await ls('drink'))[today] >= 1);
await p.screenshot({ path: OUT + 'hp_luring.png' });
await ctx.setOffline(false);
const man = await (await p.request.get(URL0 + 'manifest.webmanifest')).json();
ok('P2', 'Manifest lengkap (nama, ikon 192 dan 512, standalone)', man.short_name === 'SANTAP' && man.display === 'standalone' && man.icons.length === 3);

/* ---- Desktop, gelap, gerak dikurangi ---- */
const d = await b.newContext({ viewport: { width: 1280, height: 860 }, colorScheme: 'dark', reducedMotion: 'reduce' });
const dp = await d.newPage(); dp.on('pageerror', e => errs.push('desktop: ' + e.message));
await dp.goto(URL0 + '#hari'); await dp.evaluate(b => { for (const [k, v] of Object.entries(b.data)) if (k !== 'theme') localStorage.setItem('pulih_' + k, JSON.stringify(v)) }, bak); await dp.reload(); await dp.waitForTimeout(700);
await dp.click('#wlNext'); await dp.waitForTimeout(300);
await dp.screenshot({ path: OUT + 'desk_dark_hari.png', fullPage: true });
ok('Layout', 'Desktop: tab bawah tersembunyi', await dp.isHidden('.tabbar'));
await dp.evaluate(() => { location.hash = 'buku' }); await dp.waitForTimeout(200);
const cards = await dp.$$eval('#buku a.mod', a => a.map(e => [getComputedStyle(e).backgroundColor, getComputedStyle(e.querySelector('h3')).color, e.innerText.length]));
ok('Tema', 'Mode gelap: tujuh kartu bab berwarna dan teksnya terbaca', cards.length === 7 && cards.every(c => c[0] !== 'rgb(11, 59, 64)' && c[1] === 'rgb(11, 59, 64)' && c[2] > 20), JSON.stringify(cards[0]));
await dp.screenshot({ path: OUT + 'desk_dark_buku.png', fullPage: true });
await dp.evaluate(() => { location.hash = 'mulai' }); await dp.waitForTimeout(200);
await dp.screenshot({ path: OUT + 'desk_dark_mulai.png', fullPage: true });
ok('Tema', 'Mode gelap mengikuti sistem', await dp.evaluate(() => getComputedStyle(document.body).backgroundColor) === 'rgb(6, 42, 47)', await dp.evaluate(() => getComputedStyle(document.body).backgroundColor));
ok('Tema', 'Gerak dikurangi: animasi dimatikan', await dp.evaluate(() => getComputedStyle(document.querySelector('#hari')).animationName === 'none'));
for (const h of ['harian', 'tekstur', 'label', 'kontrol']) { await dp.evaluate(h => { location.hash = h }, h); await dp.waitForTimeout(150); await dp.screenshot({ path: OUT + `desk_dark_${h}.png`, fullPage: true }) }
await dp.evaluate(() => { localStorage.setItem('pulih_theme', '"light"') }); await dp.reload(); await dp.waitForTimeout(500);
for (const h of ['hari', 'ukur', 'menu', 'kelas', 'buku']) { await dp.evaluate(h => { location.hash = h }, h); await dp.waitForTimeout(150); await dp.screenshot({ path: OUT + `desk_${h}.png`, fullPage: true }) }
await dp.evaluate(() => { location.hash = 'menu' }); await dp.waitForTimeout(150);
const babRight = await dp.evaluate(() => { const n = document.querySelector('.babnav').getBoundingClientRect(), m = document.querySelector('main').getBoundingClientRect(); return n.left >= m.right - 5 });
ok('Layout', 'Desktop: tab bab di kanan seperti buku', babRight);
/* ---- 6.2: peran pengguna, mode latihan, masukan ---- */
{ const rc = await b.newContext({ viewport: { width: 390, height: 844 }, acceptDownloads: true }); const r = await rc.newPage();
  r.on('pageerror', e => errs.push('peran: ' + e.message));
  await r.goto(URL0); await r.waitForTimeout(500);
  ok('Peran', 'Halaman pembuka menampilkan lima pilihan peran', (await r.$$('#rolePick input[name=role]')).length === 5 && (await r.textContent('#rolePick')).includes('Tendik PLP Poltekkes'));
  await r.click('#rolePick label:has(input[value=gizi])'); await r.waitForTimeout(100);
  ok('Peran', 'Pilih Ahli gizi: teks, langkah, dan tombol menyesuaikan', (await r.textContent('#wlLead')).includes('rencana gizi') && (await r.textContent('#wlGo')) === 'Isi rencana gizi' && (await r.getAttribute('#wlNext', 'href')) === '#menu' && await r.evaluate(() => localStorage.getItem('pulih_role')) === '"gizi"');
  await r.click('#wlNext'); await r.waitForTimeout(150); await r.evaluate(() => location.hash = 'hari'); await r.waitForTimeout(150);
  ok('Peran', 'Hari ini menampilkan petunjuk untuk ahli gizi', await r.isVisible('#tRole') && (await r.textContent('#tRole')).includes('Untuk ahli gizi'));
  ok('Peran', 'Kolom "Ditetapkan oleh" memberi contoh sesuai peran', (await r.getAttribute('#lvBy', 'placeholder')) === 'Nama Anda, Ahli Gizi');
  await r.evaluate(() => location.hash = 'data'); await r.waitForTimeout(150); await r.selectOption('#roleSel', 'keluarga'); await r.waitForTimeout(100);
  await r.reload(); await r.waitForTimeout(500);
  ok('Peran', 'Ganti peran dari Data saya tersimpan (Keluarga pasien)', await r.isChecked('#rolePick input[value=keluarga]') && (await r.textContent('#wlNote')).includes('tidak tersambung otomatis'));
  ok('Peran', 'Peran pengasuh tidak menampilkan petunjuk tambahan di Hari ini', await r.evaluate(() => { document.querySelector('#rolePick input[value=pengasuh]').click(); return document.getElementById('tRole').hidden }));
  await r.click('#rolePick label:has(input[value=plp])'); await r.waitForTimeout(100);
  ok('PLP', 'Peran PLP menampilkan tombol Isi data contoh', await r.isVisible('#wlDemo') && await r.isHidden('#wlGo'));
  await r.click('#wlDemo'); await r.waitForTimeout(1200);
  ok('PLP', 'Data contoh terisi dan bilah Mode latihan tampil', await r.isVisible('#demoBar') && await r.evaluate(() => JSON.parse(localStorage.getItem('pulih_rx')).by.includes('data latihan')));
  await r.click('#wlNext'); await r.waitForTimeout(200);
  ok('PLP', 'Hari ini memakai rencana contoh (target 8 gelas, 2 tercatat)', (await r.textContent('#tDrinkNum')).trim().startsWith('2'));
  await r.click('#demoEnd'); await r.click('#demoEnd'); await r.waitForTimeout(1200);
  ok('PLP', 'Hapus data latihan: catatan hilang, peran tetap', await r.evaluate(() => localStorage.getItem('pulih_rx') === null && localStorage.getItem('pulih_demo') === null && localStorage.getItem('pulih_role') === '"plp"') && await r.isHidden('#demoBar'));
  await r.evaluate(() => { localStorage.setItem('pulih_drink', JSON.stringify({ '2026-01-01': 3 })) }); await r.reload(); await r.waitForTimeout(500);
  await r.click('#wlDemo'); await r.waitForTimeout(300);
  ok('PLP', 'Data contoh menolak mengisi bila perangkat sudah berisi catatan', (await r.textContent('#wlNote')).includes('sudah berisi catatan') && await r.evaluate(() => localStorage.getItem('pulih_demo') === null));
  await r.evaluate(() => location.hash = 'masukan'); await r.waitForTimeout(200);
  ok('Masukan', 'Halaman Beri masukan: peran terisi otomatis, enam pernyataan', await r.isChecked('#fbForm input[name=fbRole][value=plp]') && (await r.$$('#fbQs fieldset')).length === 6 && (await r.textContent('#fbQs')).includes('Data latihan mudah diisi'));
  await r.click('#fbForm button[type=submit]'); await r.waitForTimeout(100);
  ok('Masukan', 'Tanpa penilaian dan pernyataan data pasien, masukan ditolak', await r.isVisible('#fbErr') && (await r.textContent('#fbErr')).includes('isi semua penilaian'));
  await r.click('#fbForm label:has(input[name=fbRole][value=perawat])'); await r.waitForTimeout(80);
  ok('Masukan', 'Ganti peran ke Perawat: pernyataan ikut berubah', (await r.textContent('#fbQs')).includes('Ringkasan kontrol membantu saya mengevaluasi perawatan'));
  for (let i = 0; i < 6; i++) await r.click(`#fbQs label:has(input[name=fbQ${i}][value="${(i % 5) + 1}"])`);
  await r.click('#fbForm label:has(input[name=fbUse][value="Beberapa kali"])'); await r.click('#fbForm label:has(input[name=fbHelp][value="Ringkasan kontrol"])');
  await r.fill('#fbConfuse', 'Tombol simpan di Bab 2, kurang terlihat'); await r.fill('#fbIdea', '=jangan jadi rumus'); await r.check('#fbNoId');
  await r.click('#fbForm button[type=submit]'); await r.waitForTimeout(200);
  const ft = await r.textContent('#fbText');
  ok('Masukan', 'Masukan tersimpan dan teks siap dikirim', await r.isVisible('#fbOut') && ft.includes('Peran: Perawat') && ft.includes('Ringkasan kontrol') && (await r.getAttribute('#fbWa', 'href')).startsWith('https://wa.me/?text='));
  ok('Masukan', 'Rekap di perangkat menghitung masukan per peran', (await r.textContent('#fbCount')).includes('1 masukan') && (await r.textContent('#fbCount')).includes('Perawat 1'));
  const [dl] = await Promise.all([r.waitForEvent('download'), r.click('#fbCsv')]); const csv = fs.readFileSync(await dl.path(), 'utf8');
  ok('Masukan', 'Rekap CSV terunduh, isi teks aman dari rumus spreadsheet', dl.suggestedFilename().startsWith('santap-masukan-') && csv.includes('Perawat') && csv.includes("'=jangan jadi rumus") && csv.includes('"Tombol simpan di Bab 2, kurang terlihat"'));
  ok('Masukan', 'Tanpa server, tombol kirim ke server tidak tampil', await r.isHidden('#fbSrv'));
  await rc.close() }
ok('Umum', 'Tidak ada galat JavaScript', errs.length === 0, errs.join(' | '));
await b.close();
fs.writeFileSync(new URL('./hasil.json', import.meta.url), JSON.stringify(res, null, 1));
console.log(`\n${res.length - fail} lulus, ${fail} gagal dari ${res.length} uji`);
