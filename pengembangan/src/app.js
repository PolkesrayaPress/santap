/* ===== SANTAP v6: logika aplikasi =====
   Semua data hanya di localStorage perangkat (awalan pulih_). Tidak ada angka yang ditebak.
   Aplikasi tidak menentukan level IDDSI, tidak mendiagnosis, dan tidak mengatur obat. */
const VER='6.0';
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const r1=x=>Math.round(x*10)/10;
const fmt=x=>r1(x).toLocaleString('id-ID',{minimumFractionDigits:1,maximumFractionDigits:1});
const KEYS=['vals','rx','meals','prods','drink','weights','oral','vitk','visits','plan','class','times','code','expert','theme'];
const store={get(k,d){try{const v=localStorage.getItem('pulih_'+k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem('pulih_'+k,JSON.stringify(v));return true}catch(e){return false}},del(k){try{localStorage.removeItem('pulih_'+k)}catch(e){}}};
const iso=d=>new Date(d.getTime()-d.getTimezoneOffset()*6e4).toISOString().slice(0,10);
let today=iso(new Date());
const addDays=(s,n)=>{const d=new Date(s+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)};
const days7=()=>[...Array(7)].map((_,i)=>addDays(today,i-6));
const dm=s=>s.slice(8)+'/'+s.slice(5,7);
const longDate=s=>new Date(s+'T00:00:00').toLocaleDateString('id-ID',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
const weekStart=s=>{const d=new Date(s+'T00:00:00Z');return addDays(s,-((d.getUTCDay()+6)%7))};
const num=v=>{const t=String(v??'').trim().replace(',','.');return t===''?NaN:parseFloat(t)};
const subs=[];const onChange=f=>subs.push(f);const changed=()=>subs.forEach(f=>{try{f()}catch(e){console.error(e)}});
function flash(el,msg){if(!el)return;el.textContent=msg;clearTimeout(el._t);el._t=setTimeout(()=>{el.textContent=''},6000)}
async function copyText(t,msgEl){try{await navigator.clipboard.writeText(t);flash(msgEl,'Tersalin. Tempel di aplikasi tujuan.')}catch(e){flash(msgEl,'Tidak bisa menyalin otomatis. Blok teksnya, lalu salin manual.')}}
function download(name,text,type){const b=new Blob([text],{type});const u=URL.createObjectURL(b);const a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),2000)}

/* ===== BAB 1: UKUR (fungsi murni) ===== */
const JK=jk=>jk==='P'?1:0;
const TB={
 fatmahTL:d=>d.jk==='L'?56.343+2.102*d.tl:62.682+1.889*d.tl,
 fatmahPD:d=>d.jk==='L'?23.247+0.826*d.pd:28.312+0.784*d.pd,
 chumlea:d=>d.jk==='L'?2.02*d.tl-0.04*d.usia+64.19:1.83*d.tl-0.24*d.usia+84.88,
 ulna:d=>2.525*d.pu-5.828*JK(d.jk)+99.384,
 julia:d=>d.jk==='L'?34.426+0.513*d.pd+0.813*d.tl:40.915+0.457*d.pd+0.818*d.tl,
 digRL:d=>59.30+0.63*d.rl-4.33*JK(d.jk),
 digHRL:d=>79.93+1.05*d.hrl-6.12*JK(d.jk),
 demispan:d=>d.jk==='L'?1.40*d.ds+57.8:1.35*d.ds+60.1};
const TBneed={fatmahTL:['tl'],fatmahPD:['pd'],chumlea:['tl'],ulna:['pu'],julia:['tl','pd'],digRL:['rl'],digHRL:['hrl'],demispan:['ds']};
const BB={
 mulyasari:d=>2.863*d.lila-4.019*JK(d.jk)-14.533,
 gibson:d=>d.jk==='L'?2.592*d.lila-12.902:2.001*d.lila-1.223,
 wirawan:d=>d.jk==='L'?1.143*d.lila+1.716*d.betis-31.872:0.946*d.lila+0.874*d.betis-4.415,
 jung:d=>3.07*d.lila+1.10*d.tl-75.81};
const BBneed={mulyasari:['lila'],gibson:['lila'],wirawan:['lila','betis'],jung:['lila','tl']};
const FIELD={tl:['Tinggi lutut (cm)',35,70,50],pu:['Panjang ulna (cm)',18,35,26],pd:['Panjang depa (cm)',120,210,160],rl:['Rentang lengan (cm)',120,210,160],hrl:['Setengah rentang lengan (cm)',60,105,80],ds:['Demispan (cm)',60,105,78],lila:['LILA (cm)',15,50,26],betis:['Lingkar betis (cm)',20,50,31]};
/* Register audit: [nama, populasi, sumber, ketidakpastian, status ok|warn|bad] */
const REG={
 fatmahTL:['Tinggi lutut (Fatmah)','Lansia Indonesia 60 sampai 92 tahun (n=217)','Fatmah, studi lansia 2005 sampai 2008','Belum tercatat di aplikasi','ok'],
 fatmahPD:['Panjang depa (Fatmah)','Lansia Indonesia 60 sampai 92 tahun (n=217)','Fatmah, studi lansia 2005 sampai 2008','Belum tercatat di aplikasi','ok'],
 chumlea:['Tinggi lutut (Chumlea)','Lansia non-Asia','Chumlea dkk.; sumber utama belum dibaca','Belum tercatat di aplikasi','warn'],
 ulna:['Panjang ulna (Mulyasari)','Mahasiswa Indonesia 19 sampai 29 tahun (n=303)','Mulyasari dan Purbowati, J Gizi Indon 2018;7(1):30-36','Belum tercatat di aplikasi','warn'],
 julia:['Tinggi lutut + panjang depa (Julia)','Belum diketahui','Belum ditelusuri','Tidak diketahui','bad'],
 digRL:['Rentang lengan (Digssie)','Belum diketahui','Belum ditelusuri','Tidak diketahui','bad'],
 digHRL:['Setengah rentang lengan (Digssie)','Belum diketahui','Belum ditelusuri','Tidak diketahui','bad'],
 demispan:['Demispan','Belum diketahui','Belum ditelusuri','Tidak diketahui','bad'],
 mulyasari:['LILA (Mulyasari)','Mahasiswa Indonesia 19 sampai 29 tahun (n=303)','Mulyasari dan Purbowati, J Gizi Indon 2018;7(1):30-36','SEE 4,90 kg','warn'],
 gibson:['LILA (Gibson)','Belum diketahui','Tahun sitasi tidak konsisten (2005 atau 2025)','Tidak diketahui','bad'],
 wirawan:['LILA + lingkar betis (Wirawan)','Belum diketahui','Belum ditelusuri','Tidak diketahui','bad'],
 jung:['LILA + tinggi lutut (Jung)','Belum diketahui','Belum ditelusuri','Tidak diketahui','bad']};
const ST={ok:'Siap uji',warn:'Populasi berbeda',bad:'Belum diverifikasi'};
const badge=k=>`<span class="pill ${REG[k][4]}">${ST[REG[k][4]]}</span>`;
const usable=k=>REG[k][4]!=='bad';
const imt=(bb,tbcm)=>{const m=tbcm/100;return bb/(m*m)};
const kemenkes=v=>v<17?['Kurus tingkat berat','bad']:v<18.5?['Kurus tingkat ringan','warn']:v<=25?['Normal','ok']:v<=27?['Gemuk tingkat ringan','warn']:['Gemuk tingkat berat','bad'];
const asiapas=v=>v<18.5?['Berat badan kurang','warn']:v<23?['Normal','ok']:v<25?['Berisiko (overweight)','warn']:v<30?['Obesitas I','bad']:['Obesitas II','bad'];

let vals=store.get('vals',{});
let expert=store.get('expert',false)===true;
const est={tb:null,tbK:null,bb:null,bbK:null,cmp:[],imt:null,imtSrc:null};
let weights=store.get('weights',[]);
function fillMethods(sel,keys){const cur=sel.value;sel.innerHTML=keys.filter(k=>expert||usable(k)).map(k=>`<option value="${k}">${esc(REG[k][0])}${usable(k)?'':' (belum diverifikasi)'}</option>`).join('');if([...sel.options].some(o=>o.value===cur))sel.value=cur}
function fields(box,keys){box.innerHTML=keys.map(k=>{const f=FIELD[k];const v=vals[k]??f[3];return `<div><label for="f_${box.id}_${k}">${f[0]}</label><input id="f_${box.id}_${k}" data-k="${k}" type="number" inputmode="decimal" step="0.1" value="${esc(v)}"></div>`}).join('')}
function readF(box,keys){const d={jk:$('jk').value,usia:num($('usia').value)},errs=[];for(const k of keys){const el=box.querySelector(`[data-k=${k}]`);const v=num(el.value);const f=FIELD[k];vals[k]=el.value;if(!isFinite(v))errs.push(`${f[0]} belum diisi.`);else if(v<f[1]||v>f[2])errs.push(`${f[0]} ${v} di luar rentang wajar ${f[1]} sampai ${f[2]} cm.${k==='lila'&&v>f[2]?' Apakah Anda memasukkan milimeter?':''}`);d[k]=v}return{d,errs}}
function lastScale(){const w=weights.filter(x=>x.src==='scale').sort((a,b)=>a.d.localeCompare(b.d));return w[w.length-1]||null}
function cmpBox(list,unit){return list.length?`<div class="note bad" style="margin-top:10px"><b>Pembanding, belum diverifikasi.</b> Jangan dipakai untuk keputusan pasien dan tidak dipakai untuk IMT.<ul>${list.map(x=>`<li>${esc(REG[x[0]][0])}: ${fmt(x[1])} ${unit}</li>`).join('')}</ul></div>`:''}
function calcAll(){
 const mt=$('mTB').value,mb=$('mBB').value;if(!mt||!mb)return;
 const a=readF($('inTB'),TBneed[mt]),b=readF($('inBB'),BBneed[mb]);
 const u=num($('usia').value);if(mt==='chumlea'&&!(u>=18&&u<=100))a.errs.push('Usia diperlukan untuk metode Chumlea (18 sampai 100 tahun).');
 store.set('vals',vals);est.cmp=[];
 if(a.errs.length){est.tb=null;est.tbK=null;$('outTB').innerHTML=`<p class="err">${a.errs.map(esc).join('<br>')}</p>`}
 else{const v=TB[mt](a.d);
  if(usable(mt)){est.tb=v;est.tbK=mt;$('outTB').innerHTML=`<div class="result">${fmt(v)} cm</div><p class="small">${esc(REG[mt][0])}. Populasi asal: ${esc(REG[mt][1])}. Ketidakpastian: ${esc(REG[mt][3])}.</p>${badge(mt)}`}
  else{est.tb=null;est.tbK=null;est.cmp.push(['TB',mt,v]);$('outTB').innerHTML=`<p class="small">Formula ini belum diverifikasi, jadi tidak ada angka utama.</p>${cmpBox([[mt,v]],'cm')}`}}
 if(b.errs.length){est.bb=null;est.bbK=null;$('outBB').innerHTML=`<p class="err">${b.errs.map(esc).join('<br>')}</p>`}
 else{const v=BB[mb](b.d);const extra=[];
  if(expert&&mb==='mulyasari')extra.push(['gibson',BB.gibson(b.d)]);
  if(usable(mb)){est.bb=v;est.bbK=mb;$('outBB').innerHTML=`<div class="result">${fmt(v)} kg</div><p class="small">${esc(REG[mb][0])}. Populasi asal: ${esc(REG[mb][1])}. Ketidakpastian: ${esc(REG[mb][3])}${REG[mb][3].startsWith('SEE')?' (rata-rata selisih perkiraan dengan hasil timbang pada populasi asal)':''}.</p>${badge(mb)}<p class="small">Ini perkiraan, bukan hasil timbang. Bila bisa ditimbang, timbang langsung lebih baik.</p>${cmpBox(extra,'kg')}`}
  else{est.bb=null;est.bbK=null;$('outBB').innerHTML=`<p class="small">Formula ini belum diverifikasi, jadi tidak ada angka utama.</p>${cmpBox([[mb,v],...extra],'kg')}`}
  [[mb,v],...extra].filter(x=>!usable(x[0])).forEach(x=>est.cmp.push(['BB',x[0],x[1]]))}
 $('bbToLog').disabled=est.bb==null;
 const src=$('imtSrc').value,sc=lastScale();let bbU=null,srcTxt='';
 if(src==='scale'){if(sc){bbU=sc.kg;srcTxt=`berat timbang ${fmt(sc.kg)} kg (${dm(sc.d)})`}}else if(est.bb!=null){bbU=est.bb;srcTxt=`berat perkiraan ${fmt(est.bb)} kg`}
 if(est.tb!=null&&bbU!=null){const v=imt(bbU,est.tb),k=kemenkes(v),ap=asiapas(v);est.imt=v;est.imtSrc=srcTxt;est.k=k[0];est.ap=ap[0];
  $('outIMT').innerHTML=`<div class="result">${fmt(v)}</div><span class="pill ${k[1]}">Kemenkes: ${esc(k[0])}</span><span class="pill ${ap[1]}">Asia Pasifik: ${esc(ap[0])}</span><p class="small" style="margin-top:6px">Dari tinggi perkiraan ${fmt(est.tb)} cm dan ${esc(srcTxt)}.</p>`}
 else{est.imt=null;$('outIMT').innerHTML=`<p class="small">${src==='scale'&&!sc?'Belum ada berat hasil timbang di Bab 5.':'Lengkapi tinggi dan berat dari formula yang boleh dipakai.'}</p>`}
}
function rebuildUkur(){fillMethods($('mTB'),Object.keys(TB));fillMethods($('mBB'),Object.keys(BB));fields($('inTB'),TBneed[$('mTB').value]);fields($('inBB'),BBneed[$('mBB').value]);calcAll()}
$('expert').checked=expert;
$('expert').addEventListener('change',()=>{expert=$('expert').checked;store.set('expert',expert);rebuildUkur();changed()});
['mTB','mBB'].forEach(id=>$(id).addEventListener('change',()=>{rebuildUkur();changed()}));
['jk','usia','imtSrc'].forEach(id=>{$(id).addEventListener('input',()=>{calcAll();changed()});$(id).addEventListener('change',()=>{calcAll();changed()})});
$('inTB').addEventListener('input',()=>{calcAll();changed()});$('inBB').addEventListener('input',()=>{calcAll();changed()});
$('bbToLog').addEventListener('click',()=>{if(est.bb==null)return;weights.push({d:today,kg:r1(est.bb),src:'est',n:'Perkiraan '+REG[est.bbK][0]});store.set('weights',weights);flash($('bbToLogMsg'),'Tersimpan di Bab 5 sebagai berat perkiraan.');changed()});

/* ===== BAB 2: RENCANA TEKSTUR ===== */
const CAIR={'0':'Encer','1':'Sedikit kental','2':'Agak kental','3':'Kental sedang','4':'Sangat kental'};
const LV={
 '3':['Cair kental (Liquidised)','Bisa diminum dari gelas atau dimakan dengan sendok, tidak perlu dikunyah, licin tanpa gumpalan atau serat.','Uji garpu: cairan menetes perlahan di sela garpu.'],
 '4':['Lumat (Pureed)','Halus merata tanpa gumpalan, tidak lengket, mempertahankan bentuk di sendok, tidak perlu dikunyah.','Uji sendok miring: makanan jatuh utuh saat sendok dimiringkan dan hanya meninggalkan sedikit sisa.'],
 '5':['Cincang lembap (Minced and Moist)','Potongan sangat kecil dan lembap, mudah dilumat dengan lidah, tidak ada cairan yang terpisah.','Untuk dewasa, potongan cukup kecil untuk lolos di sela garpu (sekitar 4 mm).'],
 '6':['Lunak potong kecil (Soft and Bite-sized)','Lunak dan lembap, perlu sedikit dikunyah, dipotong kecil.','Untuk dewasa potongan sekitar 1,5 cm. Uji tekan garpu: hancur saat ditekan hingga kuku ibu jari memutih.'],
 '7':['Biasa, mudah dikunyah','Makanan sehari-hari yang lunak sesuai rencana.','Ikuti batasan tambahan dari ahli gizi bila ada.']};
const RX0={oral:'oral',status:'none',lv:'',cair:'',by:'',date:'',naLim:'',alg:'',menu:'',warfarin:false,minTarget:'',gelasMl:''};
const rxSaved=store.get('rx',null);
let rx=Object.assign({},RX0,rxSaved||{});
if(rxSaved&&!rxSaved.status){rx.status=(rx.lv||rx.cair)?(rx.by&&rx.date?'recorded':'confirm'):'none';store.set('rx',rx)}
const isNPO=()=>rx.oral==='npo';
const planOK=()=>!isNPO()&&rx.status!=='none'&&!!(rx.lv||rx.cair);
const STATUS_TXT={none:'Belum ada rencana tertulis',recorded:'Rencana telah dicatat',confirm:'Perlu konfirmasi tenaga kesehatan'};
const STATUS_HELP={none:'Level makanan dan minuman tidak bisa diisi. Minta penilaian menelan ke tenaga kesehatan dulu.',recorded:'Wajib mengisi siapa yang menetapkan dan tanggal rencana.',confirm:'Pilih ini bila level hanya dari ingatan atau lisan. Semua halaman akan menampilkan tanda "perlu konfirmasi".'};
function formRx(){return{oral:$('oralNo').checked?'npo':'oral',status:$('rxStatus').value,lv:$('lv').value,cair:$('cair').value,by:$('lvBy').value.trim(),date:$('lvDate').value,naLim:$('naLim').value.trim(),alg:$('alg').value.trim(),warfarin:$('warfarin').checked,minTarget:$('minTarget').value.trim(),gelasMl:$('gelasMl').value.trim()}}
function loadRxForm(){$('oralYes').checked=!isNPO();$('oralNo').checked=isNPO();$('rxStatus').value=rx.status;$('lv').value=rx.lv;$('cair').value=rx.cair;$('lvBy').value=rx.by;$('lvDate').value=rx.date;$('naLim').value=rx.naLim;$('alg').value=rx.alg;$('warfarin').checked=!!rx.warfarin;$('minTarget').value=rx.minTarget;$('gelasMl').value=rx.gelasMl;syncRxForm()}
function syncRxForm(){const f=formRx(),off=f.oral==='npo'||f.status==='none';['lv','cair'].forEach(id=>{$(id).disabled=off;if(off)$(id).value=''});$('minTarget').disabled=f.oral==='npo';$('rxStatusHelp').textContent=f.oral==='npo'?'Pasien tidak boleh lewat mulut: level makanan dan minuman dimatikan.':STATUS_HELP[f.status]}
function validateRx(f){const e=[];
 if(f.status==='recorded'){if(!f.by)e.push('Isi siapa yang menetapkan rencana (nama dan profesi).');if(!f.date)e.push('Isi tanggal rencana.');if(f.oral!=='npo'&&!f.lv&&!f.cair)e.push('Isi level makanan atau minuman yang tertulis di rencana.')}
 if(f.date&&f.date>today)e.push('Tanggal rencana tidak boleh di masa depan.');
 if(f.naLim!==''&&!(num(f.naLim)>0&&num(f.naLim)<=10000))e.push('Batas natrium harus angka antara 1 dan 10.000 mg.');
 if(f.minTarget!==''&&!(Number.isInteger(num(f.minTarget))&&num(f.minTarget)>=1&&num(f.minTarget)<=20))e.push('Target minum harus bilangan bulat 1 sampai 20 gelas.');
 if(f.gelasMl!==''&&!(num(f.gelasMl)>=50&&num(f.gelasMl)<=500))e.push('Ukuran gelas harus 50 sampai 500 ml.');
 return e}
function showLv(){const o=$('lvOut');
 if(isNPO()){o.innerHTML=`<h2>Tidak boleh lewat mulut</h2><p class="note bad"><b>Jangan beri makanan, minuman, atau obat lewat mulut.</b> Ikuti petunjuk tim kesehatan untuk makanan dan obat lewat selang.</p><p>Perawatan mulut tetap dilakukan setiap hari. Bila ada perubahan kondisi, tanyakan ke tim kesehatan kapan menelan boleh dinilai ulang.</p>${rx.by?`<p class="small">Dicatat dari: ${esc(rx.by)}${rx.date?', '+esc(rx.date):''}.</p>`:''}`;return}
 if(rx.status==='none'||(!rx.lv&&!rx.cair)){o.innerHTML='<h2>Belum ada rencana tertulis</h2><p>Minta dokter, terapis wicara, atau ahli gizi menilai kemampuan menelan sebelum mengubah tekstur makanan atau kekentalan minuman. Bila pasien sering batuk atau tersedak saat makan atau minum, sampaikan pada kunjungan berikutnya, atau segera bila disertai sesak.</p>';return}
 const st=rx.status==='confirm'?'<p class="note"><b>Perlu konfirmasi tenaga kesehatan.</b> Level di bawah belum dicocokkan dengan rencana tertulis. Tanyakan pada kontrol berikutnya.</p>':`<p class="small">Ditetapkan oleh ${esc(rx.by)} pada ${esc(rx.date)}.</p>`;
 const d=rx.lv?LV[rx.lv]:null;
 o.innerHTML=st+(d?`<div class="level"><p class="small">Makanan: level ${esc(rx.lv)} IDDSI</p><h2>${esc(d[0])}</h2><p>${esc(d[1])}</p><p><b>Cara cek:</b> ${esc(d[2])} Uji pada suhu saat makanan benar-benar disajikan, karena kekentalan berubah ketika dingin atau panas.</p></div>`:'<p>Level makanan tidak tercatat.</p>')+(rx.cair?`<p><b>Minuman:</b> level ${esc(rx.cair)} (${esc(CAIR[rx.cair])}). Minuman dan kuah mengikuti level ini. <b>Bentuk atau kekentalan obat mengikuti petunjuk dokter atau apoteker. Jangan diubah sendiri.</b></p>`:'<p>Level minuman tidak tercatat.</p>')+(rx.minTarget?`<p><b>Target minum:</b> ${esc(rx.minTarget)} gelas per hari${rx.gelasMl?' (1 gelas '+esc(rx.gelasMl)+' ml)':''}.</p>`:'')+'<p class="small">Ringkasan ini membantu, bukan pengganti dokumen resmi IDDSI dan arahan tenaga kesehatan.</p>'}
document.querySelectorAll('input[name=oral]').forEach(r=>r.addEventListener('change',()=>{syncRxForm();flash($('lvMsg'),'Ada perubahan yang belum disimpan.')}));
$('rxStatus').addEventListener('change',()=>{syncRxForm();flash($('lvMsg'),'Ada perubahan yang belum disimpan.')});
['lv','cair','lvBy','lvDate','naLim','alg','minTarget','gelasMl','warfarin'].forEach(id=>$(id).addEventListener('change',()=>flash($('lvMsg'),'Ada perubahan yang belum disimpan.')));
$('saveLv').addEventListener('click',()=>{const f=formRx();if(f.oral==='npo'||f.status==='none'){f.lv='';f.cair=''}if(f.oral==='npo')f.minTarget='';
 const e=validateRx(f);if(e.length){$('lvMsg').innerHTML=`<span class="err">${e.map(esc).join(' ')}</span>`;return}
 rx=Object.assign({},rx,f);store.set('rx',rx);$('lvMsg').textContent='Rencana tersimpan di perangkat ini.';showLv();changed()});

/* ===== BAB 3: MENU (P6) ===== */
const IDEAS={
 '3':[['Sup krim labu kuning saring','Labu kuning dan kaldu direbus lunak, diblender sangat halus, lalu disaring sampai licin tanpa serat.'],['Bubur sumsum encer saring','Bubur tepung beras dimasak lebih encer, diaduk sampai licin, disaring.'],['Jus pepaya tanpa ampas','Pepaya matang diblender lalu disaring. Kekentalan disesuaikan level minuman pasien.']],
 '4':[['Bubur nasi saring kaldu ayam','Nasi dimasak dengan kaldu sampai sangat lunak, diblender halus sampai tidak berbutir.'],['Puree kentang wortel','Kentang dan wortel direbus lunak, dilumatkan dengan sedikit susu atau kaldu sampai halus.'],['Tim ikan kakap lumat','Ikan tanpa duri dikukus, diblender bersama kuah sampai halus dan tidak lengket.'],['Puree pisang matang','Pisang sangat matang dilumatkan sampai halus tanpa gumpalan.']],
 '5':[['Nasi tim ayam cincang lembap','Nasi tim lunak dengan ayam cincang sangat halus dan kuah kental, tanpa cairan terpisah.'],['Tahu kukus lumat dengan saus kental','Tahu dikukus, dihancurkan dengan garpu, disiram saus kental.'],['Telur orak-arik lembut','Telur dimasak pelan sampai lembut, dicincang halus, disajikan lembap.']],
 '6':[['Ikan kukus potong kecil dengan saus','Ikan tanpa duri dikukus lunak, dipotong kecil, disajikan dengan saus agar lembap.'],['Labu siam rebus potong kecil','Labu siam direbus sampai lunak dan dipotong kecil.'],['Pepaya matang potong kecil','Pepaya sangat matang dipotong kecil tanpa kulit dan biji.']],
 '7':[['Nasi lembek dengan sayur bening','Nasi dimasak lebih lembek, sayur bening lunak, lauk direbus atau dikukus.'],['Pepes tahu lunak','Tahu dan telur dibungkus daun, dikukus sampai lunak.']]};
const menuItems=()=>String(rx.menu||'').split('\n').map(s=>s.trim()).filter(Boolean);
let plan=store.get('plan',{week:'',cells:{}});
let ideaTouched=false;
function renderIdeas(){const lv=$('ideaLv').value,ok=planOK()&&rx.lv===lv;
 $('ideaList').innerHTML=(planOK()&&rx.lv&&rx.lv!==lv?`<p class="note">Rencana pasien level ${esc(rx.lv)}. Ide level ${esc(lv)} hanya untuk dibaca.</p>`:'')+`<p class="small">Level ${esc(lv)}: ${esc(LV[lv][0])}</p><ul style="padding-left:18px">${IDEAS[lv].map((x,i)=>`<li style="margin-bottom:10px"><b>${esc(x[0])}</b> <span class="pill warn">Draf</span><br><span class="small">${esc(x[1])}</span><br><button class="btn ghost sm" type="button" data-idea="${i}" ${ok?'':'disabled'} style="margin-top:6px">Masukkan ke daftar disetujui</button></li>`).join('')}</ul>`}
$('ideaLv').addEventListener('change',()=>{ideaTouched=true;renderIdeas()});
$('ideaList').addEventListener('click',e=>{const i=e.target.dataset.idea;if(i===undefined)return;const by=$('ideaBy').value.trim();if(!by){flash($('menuMsg'),'Isi dulu nama ahli gizi yang menyetujui.');$('ideaBy').focus();return}
 const it=IDEAS[$('ideaLv').value][+i];if(menuItems().some(m=>m.startsWith(it[0]+' ('))){flash($('menuMsg'),'Menu itu sudah ada di daftar.');return}
 rx.menu=[...menuItems(),`${it[0]} (disetujui ${by}, ${dm(today)})`].join('\n');store.set('rx',rx);$('menuList').value=rx.menu;flash($('menuMsg'),'Ditambahkan ke daftar menu disetujui.');changed()});
$('menuSave').addEventListener('click',()=>{rx.menu=$('menuList').value.split('\n').map(s=>s.trim().slice(0,160)).filter(Boolean).slice(0,60).join('\n');store.set('rx',rx);flash($('menuMsg'),'Daftar menu tersimpan.');changed()});
const DAYN=['Senin','Selasa','Rabu','Kamis','Jumat','Sabtu','Minggu'],SLOTS=['Pagi','Siang','Malam'];
function renderPlan(){const ws=weekStart(today);if(plan.week!==ws){plan={week:ws,cells:{}};store.set('plan',plan)}
 const items=menuItems(),dis=!planOK();
 $('planTbl').tBodies[0].innerHTML=(!items.length&&!dis?'<tr><td colspan="4" class="small">Daftar menu disetujui masih kosong. Isi dulu daftar menu di atas.</td></tr>':'')+DAYN.map((n,d)=>`<tr><th scope="row">${n} ${dm(addDays(ws,d))}</th>${SLOTS.map(s=>{const k=d+'-'+s,v=plan.cells[k]||'';return `<td><label class="vh" for="pl_${k}">${n} ${s}</label><select id="pl_${k}" data-cell="${k}" ${dis?'disabled':''}><option value="">-</option>${items.map(m=>`<option${m===v?' selected':''}>${esc(m)}</option>`).join('')}${v&&!items.includes(v)?`<option selected>${esc(v)}</option>`:''}</select></td>`}).join('')}</tr>`).join('');
 $('mnNpo').hidden=!isNPO();$('mnNoPlan').hidden=isNPO()||planOK();if(document.activeElement!==$('menuList'))$('menuList').value=rx.menu||'';
 if(planOK()&&rx.lv&&IDEAS[rx.lv]&&!ideaTouched)$('ideaLv').value=rx.lv;renderIdeas()}
$('planTbl').addEventListener('change',e=>{const k=e.target.dataset.cell;if(!k)return;plan.cells[k]=e.target.value;store.set('plan',plan)});
$('planPrint').addEventListener('click',()=>window.print());
let planArm=false;$('planClear').addEventListener('click',()=>{if(!planArm){planArm=true;$('planClear').textContent='Tekan sekali lagi untuk mengosongkan';setTimeout(()=>{planArm=false;$('planClear').textContent='Kosongkan minggu ini'},5000);return}planArm=false;$('planClear').textContent='Kosongkan minggu ini';plan.cells={};store.set('plan',plan);renderPlan()});

/* ===== BAB 4: CEK LABEL (mesin NutriBestie deterministik) ===== */
const norm=t=>' '+String(t).toLowerCase().replace(/[^a-z0-9à-ÿ]+/g,' ')+' ';
function findTerms(text,list){const T=norm(text),hits=[];
 list.forEach((rec,ri)=>{for(const term of rec.t){const q=norm(term);if(q.trim().length<2)continue;let i=T.indexOf(q);while(i>=0){hits.push({ri,s:i,e:i+q.length,term});i=T.indexOf(q,i+1)}}});
 const keep=hits.filter(h=>!hits.some(o=>o!==h&&o.s<=h.s&&o.e>=h.e&&(o.e-o.s)>(h.e-h.s)));
 const byRec=new Map();keep.forEach(h=>{if(!byRec.has(h.ri))byRec.set(h.ri,h.term)});
 return [...byRec].map(([ri,term])=>({rec:list[ri],term}))}
const LVL=['A','B','C','D'];
const lev=(v,cut)=>{for(let i=0;i<3;i++)if(v<=cut[i])return i;return 3};
function nutriLevel(d,sweet){
 if(!(d.vol>0))return{err:'Volume siap minum per sajian belum diisi, jadi Nutri-Level tidak dihitung.'};
 const per=x=>x/d.vol*100,out={},miss=[];
 if(isFinite(d.S))out.S=[per(d.S),lev(per(d.S),[0.5,6,12.5])];else miss.push('gula');
 if(isFinite(d.Na))out.Na=[per(d.Na),lev(per(d.Na),[5,120,500])];else miss.push('natrium');
 if(d.milk)out.F=null;else if(isFinite(d.F))out.F=[per(d.F),lev(per(d.F),[0.5,3,17])];else miss.push('lemak total');
 if(miss.length)return{err:`Data ${miss.join(', ')} belum diisi, jadi Nutri-Level tidak dapat ditentukan.`,out};
 let L=Math.max(out.S[1],out.Na[1],out.F?out.F[1]:0),note='';
 if(L<=1){if(sweet==='unk')note=`Level ${LVL[L]} masih sementara: komposisi belum diisi, sehingga penggunaan BTP pemanis belum dapat diverifikasi.`;
  else if(sweet==='art'){L=2;note='Terdeteksi BTP pemanis buatan. Level A dan B tidak boleh memakai pemanis buatan, sehingga estimasi menjadi Level C.'}
  else if(sweet==='nat'&&L===0){L=1;note='Terdeteksi BTP pemanis alami. Level A tidak boleh memakai BTP pemanis, sehingga estimasi menjadi Level B.'}}
 return{out,L,note}}
let prods=store.get('prods',[]);
let aiFilled=false,lbLast=null;
function lbRead(){const n=id=>num($(id).value);return{nm:$('lbNm').value.trim()||'Produk tanpa nama',type:$('lbType').value,saji:n('lbSaji'),vol:n('lbVol'),eat:n('lbEat'),E:n('lbE'),F:n('lbF'),SF:n('lbSF'),P:n('lbP'),S:n('lbS'),Na:n('lbNa'),milk:$('lbMilk').checked,comp:$('lbComp').value,decl:$('lbDecl').value}}
const SRC=/(pati|starch)\s+(jagung|tapioka|singkong|ubi|kentang|beras|sagu|corn|tapioca|cassava|potato|rice)/i;
function renderLabel(){
 const d=lbRead(),isA=d.type!=='B';document.querySelectorAll('.mA').forEach(e=>e.style.display=isA?'':'none');
 $('lbNpo').hidden=!isNPO();
 const eat=d.eat>0?d.eat:NaN,html=[];
 const algs=(d.comp.trim()?findTerms(d.comp,ALG):[]).filter(a=>!(/^(pati|starch)$/i.test(a.term)&&SRC.test(d.comp)&&!new RegExp('(pati|starch)(?!\\s+(jagung|tapioka|singkong|ubi|kentang|beras|sagu|corn|tapioca|cassava|potato|rice))','i').test(d.comp)));
 const btps=d.comp.trim()?findTerms(d.comp,BTPDB):[];
 const pem=btps.filter(b=>/Pemanis/.test(b.rec.g)),sweet=!d.comp.trim()?'unk':pem.some(b=>/Buatan/.test(b.rec.g))?'art':pem.length?'nat':'none';
 html.push(`<h2>${esc(d.nm)}</h2>`);
 if(isNPO())html.push('<p class="err">Pasien tidak boleh makan atau minum lewat mulut. Jangan berikan produk ini lewat mulut.</p>');
 const pt=(rx.alg||'').split(/[,;]+/).map(s=>s.trim()).filter(Boolean);
 const ptHit=pt.filter(w=>norm(d.comp+' '+d.decl).includes(norm(w))||algs.some(a=>norm(a.rec.c).includes(norm(w))));
 if(ptHit.length)html.push(`<p class="err">Cocok dengan pantangan pasien di rencana: ${ptHit.map(esc).join(', ')}. Jangan diberikan sebelum dikonfirmasi ke ahli gizi.</p>`);
 if(planOK()&&rx.lv&&+rx.lv<=6)html.push(`<p><b>Tekstur:</b> pasien memakai level ${esc(rx.lv)} (${esc(LV[rx.lv][0])})${rx.status==='confirm'?', perlu konfirmasi tenaga kesehatan':''}. Label tidak menunjukkan tekstur. Lakukan cara cek level ${esc(rx.lv)} pada produk sebelum diberikan; bila tidak lolos, jangan diberikan dalam bentuk aslinya.</p>`);
 if(planOK()&&rx.cair&&isA)html.push(`<p><b>Minuman:</b> pasien memakai level ${esc(rx.cair)} (${esc(CAIR[rx.cair])}). Minuman ini harus disesuaikan kekentalannya sesuai arahan tenaga kesehatan.</p>`);
 const rows=[['Energi',d.E,'kkal'],['Lemak total',d.F,'g'],['Lemak jenuh',d.SF,'g'],['Protein',d.P,'g'],['Gula',d.S,'g'],['Natrium',d.Na,'mg']].filter(r=>isFinite(r[1]));
 if(rows.length&&isFinite(eat)){const lim=num(rx.naLim)>0?num(rx.naLim):null;
  html.push(`<h3>Jumlah yang dimakan (${fmt(eat)} sajian)</h3><table><tbody>${rows.map(r=>`<tr><td>${r[0]}</td><td class="n">${r[2]==='mg'||r[2]==='kkal'?Math.round(r[1]*eat):fmt(r[1]*eat)} ${r[2]}</td></tr>`).join('')}</tbody></table>`);
  if(isFinite(d.Na)){const tot=d.Na*eat;html.push(lim?`<p><b>${Math.round(tot/lim*100)}% dari batas natrium harian pasien</b> (${lim.toLocaleString('id-ID')} mg, ditetapkan ahli gizi). Setara garam sekitar ${fmt(tot*2.5/1000)} g.</p>`:`<p class="small">Setara garam sekitar ${fmt(tot*2.5/1000)} g. Batas natrium harian pasien belum diisi di Bab 2.</p>`)}}
 else html.push('<p class="small">Isi angka per sajian dan jumlah sajian yang dimakan untuk menghitung asupan.</p>');
 if(isA){const r=nutriLevel(d,sweet);
  if(r.err)html.push(`<h3>Nutri-Level BPOM</h3><p class="small">${esc(r.err)}</p>`);
  else{const f=(k,u)=>r.out[k]?`${fmt(r.out[k][0])} ${u}/100 ml, Level ${LVL[r.out[k][1]]}`:'dikecualikan';
   html.push(`<h3>Estimasi Nutri-Level: <span class="pill">${LVL[r.L]}</span></h3><table><tbody><tr><td>Gula</td><td class="n">${f('S','g')}</td></tr><tr><td>Natrium</td><td class="n">${f('Na','mg')}</td></tr><tr><td>Lemak total</td><td class="n">${f('F','g')}</td></tr></tbody></table>${r.note?`<p>${esc(r.note)}</p>`:''}<p class="small">Estimasi berdasarkan kriteria PerBPOM 10/2026 untuk minuman, bukan Nutri-Level resmi pada kemasan dan bukan penilaian keamanan.</p>`)}}
 else html.push('<p class="small">Nutri-Level hanya berlaku untuk minuman, jadi tidak dihitung untuk produk ini.</p>');
 const decl=d.decl.trim();
 html.push('<h3>Alergen</h3>'+(decl?`<p><b>Pernyataan kemasan:</b> ${esc(decl)}</p>`:'')+(algs.length?`<ul>${algs.map(a=>`<li><b>${esc(a.rec.c)}</b> (dari "${esc(a.term)}")${a.rec.k==='SULFITE'?': <span class="small">Istilah sulfit saja belum memastikan kadarnya mencapai ambang wajib cantum. Bila kemasan menyatakan mengandung sulfit, ikuti pernyataan itu.</span>':a.rec.k==='AMBIGUOUS_SOURCE'?`: <span class="small">${esc(a.rec.v)}</span>`:''}</li>`).join('')}</ul>`:(d.comp.trim()?'<p>Pada komposisi yang diisi, tidak teridentifikasi alergen yang disebutkan secara eksplisit.</p>':'<p class="small">Komposisi belum diisi.</p>')));
 if(btps.length){const pr=btps.filter(b=>b.rec.p),ok=btps.filter(b=>!b.rec.p);
  html.push('<h3>Bahan tambahan pangan</h3>'+(pr.length?`<p class="err">Temuan regulatori serius: ${pr.map(b=>esc(b.rec.n)).join(', ')} termasuk bahan yang dilarang digunakan sebagai BTP. Jangan diberikan dan laporkan ke BPOM.</p>`:'')+(ok.length?`<ul>${ok.map(b=>`<li>${esc(b.rec.n)}${b.rec.i?` (INS ${esc(b.rec.i)})`:''}: ${esc(b.rec.g)}</li>`).join('')}</ul><p class="small">Keberadaan BTP yang diizinkan tidak berarti berbahaya. Kesesuaian kadarnya tidak dapat ditentukan dari label.</p>`:''))}
 if(aiFilled&&!$('lbVf').checked)html.splice(1,0,'<p class="note"><b>Belum dicocokkan.</b> Hasil di bawah memakai angka bacaan AI yang belum diperiksa.</p>');
 $('lbOut').innerHTML=html.join('');
 lbLast={nm:d.nm,na:isFinite(d.Na)&&isFinite(eat)?d.Na*eat:null,s:isFinite(d.S)&&isFinite(eat)?d.S*eat:null,f:[...ptHit.map(w=>'pantangan: '+w),...btps.filter(b=>b.rec.p).map(b=>'BTP dilarang: '+b.rec.n),...algs.filter(a=>a.rec.k!=='AMBIGUOUS_SOURCE'&&a.rec.k!=='LABEL_DECLARATION').map(a=>a.rec.c)],d:today}}
function renderProds(){$('lbRows').innerHTML=prods.length?prods.map((p,i)=>`<tr><td>${esc(p.nm)}</td><td>${p.na==null?'tidak diisi':Math.round(p.na)+' mg'}</td><td>${p.s==null?'tidak diisi':fmt(p.s)+' g'}</td><td>${esc([...new Set(p.f||[])].join('; ')||'tidak ada')}</td><td><button class="btn ghost sm" type="button" data-pdel="${i}">Hapus</button></td></tr>`).join(''):'<tr><td colspan="5" class="small">Belum ada produk.</td></tr>'}
function lockSave(){$('lbSave').disabled=aiFilled&&!$('lbVf').checked}
$('lbForm').addEventListener('input',e=>{if(e.target.classList)e.target.classList.remove('ai');lockSave();renderLabel()});
$('lbType').addEventListener('change',renderLabel);
$('lbVf').addEventListener('change',()=>{lockSave();renderLabel()});
$('lbSave').addEventListener('click',()=>{renderLabel();if(!lbLast)return;prods.unshift(lbLast);prods=prods.slice(0,30);store.set('prods',prods);flash($('lbMsg'),'Tersimpan. Formulir dikosongkan untuk produk berikutnya.');['lbNm','lbSaji','lbVol','lbE','lbF','lbSF','lbP','lbS','lbNa','lbComp','lbDecl'].forEach(id=>$(id).value='');$('lbEat').value='1';$('lbMilk').checked=false;$('lbType').value='B';aiFilled=false;$('vfWrap').hidden=true;$('phMsg').innerHTML='';document.querySelectorAll('#label .ai').forEach(e=>e.classList.remove('ai'));lockSave();renderProds();renderLabel();changed()});
$('lbRows').addEventListener('click',e=>{const i=e.target.dataset.pdel;if(i!==undefined){prods.splice(+i,1);store.set('prods',prods);renderProds();changed()}});
const codeHdr=()=>{const c=store.get('code','');return c?{'X-Santap-Code':c}:{}};
function shrink(file){return new Promise((res,rej)=>{const img=new Image(),u=URL.createObjectURL(file);img.onload=()=>{const m=1600,k=Math.min(1,m/Math.max(img.width,img.height)),c=document.createElement('canvas');c.width=Math.round(img.width*k);c.height=Math.round(img.height*k);c.getContext('2d').drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(u);res(c.toDataURL('image/jpeg',0.85).split(',')[1])};img.onerror=()=>rej(new Error('Foto tidak dapat dibuka.'));img.src=u})}
async function readOne(file){const image=await shrink(file);let r;
 try{r=await fetch('api/label.php',{method:'POST',headers:{'Content-Type':'application/json',...codeHdr()},body:JSON.stringify({image,mime:'image/jpeg',consent:true})})}catch(e){throw new Error(navigator.onLine?'Layanan baca foto tidak dapat dihubungi.':'Perangkat sedang luring. Baca foto otomatis butuh internet.')}
 let j=null;try{j=await r.json()}catch(e){}
 if(r.status===401)throw new Error('Kode akses server kosong atau salah. Isi di halaman Data saya.');
 if(!r.ok||!j||!j.data)throw new Error((j&&j.error)||'Layanan baca foto belum tersedia di alamat ini.');return j.data}
function merge(list){const o={tidak_terbaca:[]};for(const d of list){for(const[k,v]of Object.entries(d)){if(k==='tidak_terbaca'){if(Array.isArray(v))o.tidak_terbaca.push(...v);continue}if(o[k]==null&&v!=null)o[k]=v}}return o}
function applyAI(d){document.querySelectorAll('#label .ai').forEach(e=>e.classList.remove('ai'));
 ['lbNm','lbSaji','lbVol','lbE','lbF','lbSF','lbP','lbS','lbNa','lbComp','lbDecl'].forEach(id=>$(id).value='');$('lbMilk').checked=false;
 const notes=[],set=(id,v)=>{if(v==null||v==='')return;$(id).value=typeof v==='number'?String(Math.round(v*100)/100):v;$(id).classList.add('ai')};
 const tm={minuman_siap_minum:'A1',minuman_bubuk_konsentrat:'A2',pangan_lain:'B'};
 if(d.jenis&&tm[d.jenis]){$('lbType').value=tm[d.jenis];$('lbType').classList.add('ai')}
 set('lbNm',d.nama_produk);set('lbSaji',d.takaran_saji);set('lbVol',d.volume_saji_ml);
 let f=1;
 if(d.basis==='per_100g'||d.basis==='per_100ml'){if(d.takaran_saji>0){f=d.takaran_saji/100;notes.push(`Tabel gizi ditulis ${d.basis==='per_100g'?'per 100 g':'per 100 ml'}; angka sudah dikonversi ke per sajian ${d.takaran_saji} ${d.satuan_takaran||''}.`)}else{f=null;notes.push('Tabel gizi ditulis per 100 g/ml tetapi takaran saji tidak terbaca, jadi angka gizi tidak diisi.')}}
 else if(!d.basis)notes.push('Dasar angka (per sajian atau per 100 g) tidak terbaca. Pastikan angka yang terisi adalah per sajian.');
 if(f!==null){const g=x=>x==null?null:x*f;set('lbE',g(d.energi_kkal));set('lbF',g(d.lemak_total_g));set('lbSF',g(d.lemak_jenuh_g));set('lbP',g(d.protein_g));set('lbS',g(d.gula_g));set('lbNa',g(d.natrium_mg))}
 if(d.natrium_mg==null&&d.garam_g!=null)notes.push(`Label mencantumkan garam ${d.garam_g} g, bukan natrium. Kolom natrium dibiarkan kosong; isi bila kemasan mencantumkan natrium.`);
 set('lbComp',d.komposisi);set('lbDecl',d.pernyataan_alergen);
 if(d.petunjuk_penyajian)notes.push('Petunjuk penyajian di kemasan: "'+d.petunjuk_penyajian+'". Isi volume siap minum per sajian sesuai petunjuk ini.');
 if(d.tidak_terbaca&&d.tidak_terbaca.length)notes.push('Tidak terbaca: '+[...new Set(d.tidak_terbaca)].join(', ')+'.');
 aiFilled=true;$('vfWrap').hidden=false;$('lbVf').checked=false;lockSave();
 $('phMsg').innerHTML=`<div class="note"><b>Isian bertanda kuning berasal dari AI.</b> Cocokkan satu per satu dengan kemasan sebelum dipakai.${notes.length?'<ul>'+notes.map(n=>`<li>${esc(n)}</li>`).join('')+'</ul>':''}</div>`;
 renderLabel()}
$('phIn').addEventListener('change',async e=>{const files=[...e.target.files].slice(0,3);e.target.value='';if(!files.length)return;
 if(!$('phOk').checked){$('phMsg').innerHTML='<p class="err">Centang persetujuan pengiriman foto terlebih dahulu.</p>';return}
 $('phMsg').innerHTML=`<p class="small">Membaca ${files.length} foto...</p>`;
 try{const res=[];for(const f of files)res.push(await readOne(f));applyAI(cleanLabel(merge(res)))}catch(err){$('phMsg').innerHTML=`<p class="err">${esc(err.message)}</p><p class="small">Anda tetap bisa mengisi formulir secara manual.</p>`}});
$('byoPrompt').textContent=LABEL_PROMPT;
$('byoCopy').addEventListener('click',()=>copyText(LABEL_PROMPT,$('byoMsg')));
function cleanLabel(d){const nk=['takaran_saji','sajian_per_kemasan','volume_saji_ml','energi_kkal','lemak_total_g','lemak_jenuh_g','protein_g','gula_g','natrium_mg','garam_g'];
 const sk=['nama_produk','jenis','basis','satuan_takaran','komposisi','pernyataan_alergen','petunjuk_penyajian'];const o={};
 nk.forEach(k=>{let v=d[k];if(typeof v==='string')v=parseFloat(v.replace(',','.'));o[k]=(typeof v==='number'&&isFinite(v)&&v>=0)?v:null});
 sk.forEach(k=>{o[k]=typeof d[k]==='string'?d[k].trim().slice(0,4000):null});
 if(!['per_sajian','per_100g','per_100ml'].includes(o.basis))o.basis=null;
 if(!['minuman_siap_minum','minuman_bubuk_konsentrat','pangan_lain'].includes(o.jenis))o.jenis=null;
 o.tidak_terbaca=Array.isArray(d.tidak_terbaca)?d.tidak_terbaca.filter(x=>typeof x==='string').map(x=>x.slice(0,120)):[];return o}
$('byoFill').addEventListener('click',()=>{const raw=$('byoJson').value,m=raw.match(/\{[\s\S]*\}/);
 if(!m){$('phMsg').innerHTML='<p class="err">Tidak ditemukan kode JSON. Salin seluruh jawaban AI, termasuk tanda kurung kurawal { }.</p>';return}
 let d;try{d=JSON.parse(m[0])}catch(e){$('phMsg').innerHTML='<p class="err">JSON tidak lengkap atau rusak. Minta AI mengulang jawaban hanya dalam format JSON.</p>';return}
 if(!d||typeof d!=='object'||Array.isArray(d)){$('phMsg').innerHTML='<p class="err">Isi JSON tidak dikenali.</p>';return}
 if(d.versi&&d.versi!=='pulih-label-1'){$('phMsg').innerHTML='<p class="err">Versi JSON tidak dikenali. Salin ulang prompt terbaru.</p>';return}
 applyAI(cleanLabel(d));$('byoJson').value='';$('phMsg').scrollIntoView({behavior:'smooth',block:'center'})});

/* ===== BAB 5: CATATAN HARIAN (P1, P3) ===== */
let drink=store.get('drink',{}),oral=store.get('oral',{}),meals=store.get('meals',[]),vitk=store.get('vitk',{});
const target=()=>{const t=num(rx.minTarget);return Number.isInteger(t)&&t>0?t:null};
function addDrink(n){if(isNPO())return;const c=Math.max(0,(drink[today]||0)+n);if(c===0)delete drink[today];else drink[today]=Math.min(c,40);store.set('drink',drink);changed()}
['tDrinkAdd','hDrinkAdd'].forEach(id=>$(id).addEventListener('click',()=>{addDrink(1);[$('tDrinkNum'),$('hDrinkNum')].forEach(e=>{e.classList.remove('pop');void e.offsetWidth;e.classList.add('pop')})}));
['tDrinkUndo','hDrinkUndo'].forEach(id=>$(id).addEventListener('click',()=>addDrink(-1)));
const ORAL=[['p','Pagi'],['s','Siang'],['m','Malam']];
function toggleOral(d,k){const o=oral[d]||{};o[k]=!o[k];oral[d]=o;if(!o.p&&!o.s&&!o.m)delete oral[d];store.set('oral',oral);changed()}
$('hOral').addEventListener('click',e=>{const k=e.target.dataset.oral;if(k)toggleOral(today,k)});
function renderHarian(){const npo=isNPO(),t=target(),c=drink[today]||0;
 $('hrNpo').hidden=!npo;$('hrDrink').hidden=npo;$('hrMeal').hidden=npo;
 $('hDrinkNum').innerHTML=`${c}${t?`<small> / ${t} gelas</small>`:'<small> gelas</small>'}`;
 const ds=days7(),mx=Math.max(t||0,8,...ds.map(d=>drink[d]||0));
 $('hDrinkBars').innerHTML=ds.map(d=>{const v=drink[d]||0;return `<div class="b"><span>${dm(d)}</span><div class="t"><div class="f" style="width:${Math.min(100,v/(t||mx)*100)}%"></div></div><span>${v}${t?'/'+t:''}</span></div>`}).join('');
 $('hDrinkNote').textContent=t?`Target ${t} gelas per hari dari tenaga kesehatan${rx.gelasMl?', 1 gelas '+rx.gelasMl+' ml':''}. Minuman mengikuti level IDDSI ${planOK()&&rx.cair?rx.cair:'yang ditetapkan'}.`:'Target minum belum diisi. Tanyakan ke tenaga kesehatan, lalu isi di Bab 2.';
 const o=oral[today]||{};$('hOral').innerHTML=ORAL.map(([k,n])=>`<button class="qbtn" type="button" data-oral="${k}" aria-pressed="${!!o[k]}">${n}${o[k]?' sudah':''}</button>`).join('');
 $('hOralTbl').tBodies[0].innerHTML=ds.slice().reverse().map(d=>{const x=oral[d]||{};return `<tr><td>${dm(d)}</td>${ORAL.map(([k])=>`<td>${x[k]?'Sudah':'-'}</td>`).join('')}</tr>`}).join('');
 renderWeights();renderMeals();renderVitK()}
/* Berat badan */
$('wDate').value=today;
$('wAdd').addEventListener('click',()=>{const kg=num($('wKg').value),d=$('wDate').value,src=document.querySelector('input[name=wSrc]:checked').value;
 if(!d){flash($('wMsg'),'Isi tanggal.');return}if(d>today){flash($('wMsg'),'Tanggal tidak boleh di masa depan.');return}
 if(!(kg>=20&&kg<=250)){$('wMsg').innerHTML='<span class="err">Berat harus antara 20 dan 250 kg.</span>';return}
 weights.push({d,kg:r1(kg),src,n:$('wNote').value.trim().slice(0,120)});store.set('weights',weights);$('wKg').value='';$('wNote').value='';flash($('wMsg'),'Berat tersimpan.');changed()});
$('wRows').addEventListener('click',e=>{const i=e.target.dataset.wdel;if(i!==undefined){weights.splice(+i,1);store.set('weights',weights);changed()}});
function weightStats(){const sc=weights.filter(w=>w.src==='scale').sort((a,b)=>a.d.localeCompare(b.d));if(!sc.length)return null;
 const last=sc[sc.length-1],prev=sc.length>1?sc[sc.length-2]:null,first=sc[0];
 return{last,prev,first,dPrev:prev?last.kg-prev.kg:null,dFirst:sc.length>1?last.kg-first.kg:null,pFirst:sc.length>1?(last.kg-first.kg)/first.kg*100:null,n:sc.length}}
const sgn=x=>(x>0?'+':x<0?'minus ':'')+fmt(Math.abs(x));
function renderWeights(){const all=weights.map((w,i)=>({...w,i})).sort((a,b)=>b.d.localeCompare(a.d));
 $('wRows').innerHTML=all.length?all.map(w=>`<tr><td>${esc(w.d)}</td><td>${fmt(w.kg)} kg</td><td>${w.src==='scale'?'Timbang langsung':'<span class="pill warn">Perkiraan</span>'}</td><td>${esc(w.n||'')}</td><td><button class="btn ghost sm" type="button" data-wdel="${w.i}" aria-label="Hapus catatan berat ${esc(w.d)}">Hapus</button></td></tr>`).join(''):'<tr><td colspan="5" class="small">Belum ada catatan berat.</td></tr>';
 const s=weightStats();
 $('wSum').innerHTML=s?`Terakhir ditimbang <b>${fmt(s.last.kg)} kg</b> (${dm(s.last.d)}).${s.prev?` Dibanding timbang sebelumnya (${dm(s.prev.d)}): <b>${sgn(s.dPrev)} kg</b>.`:''}${s.n>1?` Sejak catatan pertama (${dm(s.first.d)}): <b>${sgn(s.dFirst)} kg (${sgn(s.pFirst)}%)</b>.`:''} Perubahan hanya dihitung dari hasil timbang, bukan perkiraan. Penurunan berat yang tidak disengaja perlu diketahui ahli gizi: bawa catatan ini saat kontrol, atau hubungi lebih awal bila Anda khawatir.`:'Belum ada hasil timbang. Perubahan berat hanya dihitung dari hasil timbang langsung.';
 const pts=weights.slice().sort((a,b)=>a.d.localeCompare(b.d)).slice(-12);
 if(!pts.length){$('wChart').innerHTML='';return}
 const W=320,H=150,P=28,ys=pts.map(p=>p.kg),mn=Math.min(...ys)-1,mx=Math.max(...ys)+1,x=i=>P+(pts.length===1?(W-2*P)/2:i*(W-2*P)/(pts.length-1)),y=v=>H-P-(v-mn)/(mx-mn)*(H-2*P);
 const sc=pts.map((p,i)=>({p,i})).filter(o=>o.p.src==='scale');
 $('wChart').innerHTML=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Grafik berat badan ${pts.length} catatan terakhir. Titik penuh hasil timbang, belah ketupat kosong perkiraan."><line x1="${P}" y1="${H-P}" x2="${W-P/2}" y2="${H-P}" stroke="currentColor" opacity=".25"/>${sc.length>1?`<polyline points="${sc.map(o=>x(o.i)+','+y(o.p.kg)).join(' ')}" fill="none" stroke="#046670" stroke-width="3" stroke-linecap="round"/>`:''}${pts.map((p,i)=>p.src==='scale'?`<circle cx="${x(i)}" cy="${y(p.kg)}" r="5" fill="#046670"/>`:`<path d="M${x(i)} ${y(p.kg)-6}l6 6-6 6-6-6z" fill="none" stroke="#B3261E" stroke-width="2"/>`).join('')}<text x="${P}" y="14" font-size="11" fill="currentColor">${fmt(mx)} kg</text><text x="${P}" y="${H-8}" font-size="11" fill="currentColor">${fmt(mn)} kg</text></svg><p class="small"><span style="color:#046670">●</span> timbang langsung &nbsp; <span style="color:#B3261E">◇</span> perkiraan (tidak masuk perhitungan perubahan)</p>`}
/* Sisa makan */
$('mDate').value=today;
function mealToday(slot){return meals.find(m=>m.d===today&&m.t===slot)}
function renderMeals(){meals.sort((a,b)=>(b.d+b.t).localeCompare(a.d+a.t));
 $('mRows').innerHTML=meals.length?meals.map((m,i)=>`<tr><td>${esc(m.d)}</td><td>${esc(m.t)}</td><td>${100-m.s}%</td><td>${esc(m.n||'')}</td><td><button class="btn ghost sm" type="button" data-del="${i}" aria-label="Hapus catatan makan">Hapus</button></td></tr>`).join(''):'<tr><td colspan="5" class="small">Belum ada catatan.</td></tr>';
 const ds=days7();let low=0;
 $('mBars').innerHTML=ds.map(d=>{const x=meals.filter(m=>m.d===d);if(!x.length)return `<div class="b"><span>${dm(d)}</span><div class="t"></div><span class="small">kosong</span></div>`;const avg=x.reduce((s,m)=>s+100-m.s,0)/x.length;if(avg<50)low++;return `<div class="b"><span>${dm(d)}</span><div class="t"><div class="f" style="width:${avg}%"></div></div><span>${Math.round(avg)}%</span></div>`}).join('');
 $('mFlag').innerHTML=low>=3?`<span class="err">${low} hari dengan asupan di bawah separuh porsi.</span> Hubungi ahli gizi atau fasilitas kesehatan lebih awal dari jadwal kontrol.`:'Persentase adalah bagian porsi yang dimakan, bukan kecukupan energi.'}
$('addMeal').addEventListener('click',()=>{if(!$('mDate').value||isNPO())return;if($('mDate').value>today){flash($('mFlag'),'Tanggal tidak boleh di masa depan.');return}meals.push({d:$('mDate').value,t:$('mTime').value,s:+$('mSisa').value,n:$('mNote').value.trim().slice(0,200)});store.set('meals',meals);$('mNote').value='';changed()});
$('mRows').addEventListener('click',e=>{const i=e.target.dataset.del;if(i!==undefined){meals.splice(+i,1);store.set('meals',meals);changed()}});
/* Vitamin K (P3) */
$('vkDate').value=today;
$('vkSave').addEventListener('click',()=>{const n=num($('vkN').value),d=$('vkDate').value;if(!d||d>today){flash($('vkMsg'),'Isi tanggal hari ini atau sebelumnya.');return}if(!(Number.isInteger(n)&&n>=0&&n<=10)){flash($('vkMsg'),'Isi bilangan bulat 0 sampai 10.');return}vitk[d]=n;store.set('vitk',vitk);$('vkN').value='';flash($('vkMsg'),'Tersimpan.');changed()});
function vkWeeks(){const ws=weekStart(today);return [3,2,1,0].map(k=>{const s=addDays(ws,-7*k);const ds=[...Array(7)].map((_,i)=>addDays(s,i));const rec=ds.filter(d=>vitk[d]!==undefined);return{s,tot:rec.reduce((a,d)=>a+vitk[d],0),n:rec.length}})}
function renderVitK(){$('hrVitK').hidden=!rx.warfarin;if(!rx.warfarin)return;const w=vkWeeks(),mx=Math.max(1,...w.map(x=>x.tot));
 $('vkBars').innerHTML=w.map((x,i)=>`<div class="b"><span>${i===3?'Minggu ini':dm(x.s)}</span><div class="t"><div class="f" style="width:${x.tot/mx*100}%"></div></div><span>${x.tot} (${x.n} hr)</span></div>`).join('');
 const a=w[3],b=w[2];$('vkSum').textContent=`Minggu ini ${a.tot} porsi dari ${a.n} hari tercatat. Minggu lalu ${b.tot} porsi dari ${b.n} hari tercatat. Bandingkan pada jumlah hari yang sama. Bila polanya berubah banyak, sampaikan ke dokter.`}

/* ===== BAB 6: KELAS (P7) dan CEK DIRI (P4) ===== */
const MODS=[
 {id:'m1',t:'Kenali tanda stroke: SeGeRa Ke RS',b:'<p>Stroke bisa terjadi lagi. Kementerian Kesehatan memakai singkatan <b>SeGeRa Ke RS</b> untuk mengenali tanda yang muncul tiba-tiba:</p><ul><li><b>Se</b>nyum tidak simetris (wajah mencong), atau tiba-tiba tersedak dan sulit menelan</li><li><b>Ge</b>rak separuh tubuh melemah</li><li>Bica<b>ra</b> pelo atau sulit dipahami</li><li><b>Ke</b>bas atau kesemutan separuh tubuh</li><li><b>R</b>abun pada satu mata</li><li><b>S</b>akit kepala hebat atau pusing berputar mendadak</li></ul><p><b>Yang dilakukan:</b> segera ke rumah sakit (IGD) atau hubungi 119. Jangan menunggu gejala hilang sendiri.</p><p><b>Yang jangan dilakukan:</b> menusuk jari, memberi minum atau makan, atau membawa ke pengobatan lain dulu. Semua itu menunda pertolongan.</p>',
  q:[['Ayah tiba-tiba bicara pelo dan tangan kanannya lemas. Apa yang Anda lakukan?',['Menunggu sampai besok pagi','Menusuk ujung jari','Memberi minum air hangat','Segera ke IGD atau hubungi 119'],3,'Tanda stroke mendadak harus segera ditangani di rumah sakit.'],['Apa arti "Se" pada SeGeRa Ke RS?',['Sesak napas','Senyum tidak simetris','Sering lapar','Sendawa'],1,'Se berarti senyum tidak simetris atau wajah mencong.']]},
 {id:'m2',t:'Posisi aman saat makan dan minum',b:'<ul><li>Dudukkan pasien <b>setegak mungkin</b>, di kursi atau dengan sandaran tempat tidur dinaikkan. Jangan memberi makan sambil berbaring.</li><li>Pastikan pasien <b>sadar penuh</b> dan tidak mengantuk berat.</li><li>Beri <b>suapan kecil dan pelan</b>. Tunggu sampai suapan ditelan habis sebelum suapan berikutnya.</li><li>Ikuti teknik menelan yang diajarkan terapis, misalnya posisi kepala tertentu.</li><li>Kurangi gangguan: matikan TV, ajak bicara setelah menelan.</li><li>Biarkan pasien tetap duduk tegak beberapa saat setelah makan.</li><li>Periksa sisa makanan di pipi sisi yang lemah.</li></ul>',
  q:[['Posisi terbaik saat pasien makan adalah...',['Berbaring telentang','Duduk setegak mungkin','Miring ke sisi yang lemah','Bebas, yang penting kenyang'],1,'Duduk tegak membantu makanan masuk ke saluran yang benar.'],['Pasien sangat mengantuk saat jam makan. Sebaiknya...',['Tetap disuapi cepat-cepat','Ditunda sampai sadar penuh, dan sampaikan ke tenaga kesehatan bila sering terjadi','Diberi minum saja','Dipaksa makan'],1,'Makan saat mengantuk berat meningkatkan risiko tersedak.']]},
 {id:'m3',t:'Tekstur IDDSI dan cara mengujinya',b:'<p>IDDSI adalah kerangka internasional untuk menamai tekstur makanan (level 3 sampai 7) dan kekentalan minuman (level 0 sampai 4). <b>Level ditentukan tenaga kesehatan</b> setelah menilai kemampuan menelan.</p><ul><li><b>Level 4 Lumat:</b> uji sendok miring, makanan jatuh utuh dan hanya sedikit tersisa.</li><li><b>Level 5 Cincang lembap:</b> potongan cukup kecil untuk lolos di sela garpu.</li><li><b>Level 6 Lunak potong kecil:</b> potongan sekitar 1,5 cm, hancur saat ditekan garpu.</li></ul><p>Uji selalu pada <b>suhu saat disajikan</b>. Jangan mengubah level sendiri walau pasien terlihat membaik; tanyakan dulu.</p>',
  q:[['Siapa yang menentukan level IDDSI pasien?',['Pengasuh','Tetangga yang pernah merawat','Tenaga kesehatan yang menilai kemampuan menelan','Aplikasi ini'],2,'Aplikasi hanya mencatat; penentuan level adalah wewenang tenaga kesehatan.'],['Kapan tekstur makanan sebaiknya diuji?',['Saat masih panas di panci','Pada suhu saat benar-benar disajikan','Sehari sebelumnya','Tidak perlu diuji'],1,'Kekentalan berubah ketika makanan dingin atau panas.']]},
 {id:'m4',t:'Tanda tersedak dan makanan masuk saluran napas',b:'<p>Setelah stroke, makanan atau minuman bisa masuk ke saluran napas. Catat dan sampaikan ke tenaga kesehatan bila ada:</p><ul><li>Batuk atau tersedak saat atau setelah menelan</li><li>Suara terdengar basah atau serak setelah minum</li><li>Napas berbunyi, atau makanan tertahan lama di mulut</li><li>Demam berulang atau batuk berdahak setelah makan</li></ul><p><b>Darurat:</b> pasien tidak bisa bicara atau bernapas, atau wajah membiru. Segera minta pertolongan dan hubungi 119.</p>',
  q:[['Suara pasien terdengar basah setelah minum. Artinya...',['Normal, tidak perlu dicatat','Bisa tanda minuman masuk saluran napas, catat dan sampaikan ke tenaga kesehatan','Pasien perlu minum lebih banyak','Pasien kurang tidur'],1,'Suara basah bisa menandakan cairan masuk ke saluran napas.'],['Pasien tersedak berat dan tidak bisa bernapas. Apa yang dilakukan?',['Menunggu sampai reda','Memberi minum','Segera minta pertolongan darurat dan hubungi 119','Membaringkan pasien'],2,'Tersedak berat adalah keadaan darurat.']]},
 {id:'m5',t:'Perawatan mulut',b:'<p>Mulut yang kotor penuh kuman. Bila kuman ikut tertelan ke paru-paru, bisa terjadi infeksi paru (pneumonia). Penelitian menunjukkan perawatan mulut rutin membantu mencegahnya.</p><ul><li>Sikat gigi dan gusi dengan sikat lembut, pagi, siang setelah makan, dan malam.</li><li>Bersihkan lidah dan langit-langit pelan-pelan.</li><li>Lepas dan cuci gigi palsu setiap hari.</li><li>Bila pasien sulit menelan, pakai sedikit air atau kain kasa lembap. Jangan membuat pasien menelan banyak air kumur.</li><li>Pasien yang makan lewat selang <b>tetap perlu</b> perawatan mulut.</li></ul>',
  q:[['Mengapa perawatan mulut penting setelah stroke?',['Supaya wangi saja','Mengurangi risiko infeksi paru','Pasti menambah nafsu makan','Tidak penting'],1,'Kuman mulut yang tertelan ke paru dapat menyebabkan pneumonia.'],['Pasien makan lewat selang. Apakah tetap perlu perawatan mulut?',['Tidak, karena tidak makan lewat mulut','Ya, tetap perlu'],1,'Kuman tetap tumbuh di mulut walau tidak makan lewat mulut.']]},
 {id:'m6',t:'Cukup minum dan membaca label',b:'<p>Pasien yang memakai minuman kental sering <b>minum terlalu sedikit</b> karena kurang suka teksturnya. Catat gelas yang diminum dan ikuti target dari tenaga kesehatan.</p><p>Tanda kurang minum yang perlu disampaikan ke tenaga kesehatan: air kencing lebih sedikit atau pekat, bibir dan mulut kering, sembelit, lebih lemas atau bingung dari biasanya.</p><p><b>Membaca label:</b> natrium tidak sama dengan garam. 1.000 mg natrium setara sekitar 2,5 g garam. Cek label di Bab 4 sebelum memberi makanan kemasan.</p>',
  q:[['Pasien memakai minuman yang dikentalkan. Apa risikonya?',['Biasanya minum lebih banyak','Bisa minum terlalu sedikit, jadi perlu dicatat'],1,'Banyak pasien kurang suka minuman kental sehingga minum lebih sedikit.'],['1.000 mg natrium setara dengan garam sekitar...',['1 g','2,5 g','10 g','25 g'],1,'Natrium dikali sekitar 2,5 untuk memperkirakan garam.']]}];
let cls=store.get('class',{});
function renderClass(){const done=MODS.filter(m=>cls[m.id]&&cls[m.id].done).length;
 $('clsBar').innerHTML=`<div class="b"><span>Selesai</span><div class="t"><div class="f" style="width:${done/MODS.length*100}%"></div></div><span>${done}/${MODS.length}</span></div>`;
 $('clsSum').textContent=done===MODS.length?'Semua materi selesai. Ulangi kapan saja untuk menyegarkan ingatan.':`${MODS.length-done} materi lagi. Satu materi sekitar 3 menit.`;
 const open=[...document.querySelectorAll('#clsMods details[open]')].map(d=>d.dataset.mod);
 $('clsMods').innerHTML=MODS.map((m,mi)=>{const s=cls[m.id];return `<details class="card" data-mod="${m.id}"${open.includes(m.id)?' open':''}><summary>Materi ${mi+1}: ${esc(m.t)} ${s&&s.done?'<span class="pill" style="margin-left:8px">Selesai</span>':''}</summary><div class="prose">${m.b}</div><form class="quiz" data-quiz="${m.id}"><h3>Kuis singkat</h3>${m.q.map((q,qi)=>`<fieldset><legend>${qi+1}. ${esc(q[0])}</legend>${q[1].map((o,oi)=>`<label class="opt"><input type="radio" name="${m.id}_${qi}" value="${oi}"> <span>${esc(o)}</span></label>`).join('')}<p class="small" data-fb="${qi}" aria-live="polite"></p></fieldset>`).join('')}<button class="btn" type="submit">Periksa jawaban</button><p class="small" data-res aria-live="polite"></p></form></details>`}).join('')}
$('clsMods').addEventListener('submit',e=>{e.preventDefault();const f=e.target,id=f.dataset.quiz,m=MODS.find(x=>x.id===id);if(!m)return;let ok=0,ans=0;const picks={};
 m.q.forEach((q,qi)=>{const sel=f.querySelector(`input[name=${id}_${qi}]:checked`);if(sel){ans++;picks[qi]=sel.value;if(+sel.value===q[2])ok++}});
 const fill=form=>{m.q.forEach((q,qi)=>{const fb=form.querySelector(`[data-fb="${qi}"]`);if(picks[qi]===undefined){fb.textContent='Belum dijawab.';return}const r=form.querySelector(`input[name=${id}_${qi}][value="${picks[qi]}"]`);if(r)r.checked=true;fb.innerHTML=+picks[qi]===q[2]?'<b>Benar.</b> '+esc(q[3]):'<b>Belum tepat.</b> Jawaban yang benar: '+esc(q[1][q[2]])+'. '+esc(q[3])})};
 if(ans<m.q.length){fill(f);return}
 const prev=cls[id]||{};cls[id]={done:!!prev.done||ok===m.q.length,best:Math.max(prev.best||0,ok),at:today};store.set('class',cls);changed();
 const nf=document.querySelector(`form[data-quiz="${id}"]`);if(nf){nf.closest('details').open=true;fill(nf);nf.querySelector('[data-res]').textContent=`${ok} dari ${m.q.length} benar.${ok===m.q.length?' Materi ini selesai.':' Baca lagi materinya, lalu coba sekali lagi.'}`}});
const CEK=[['Minggu ini, apakah Anda bisa tidur cukup?',[1,2],'Coba bergantian jaga malam dengan anggota keluarga lain. Tidur sebentar saat pasien tidur juga membantu.'],
 ['Apakah ada orang lain yang bisa menggantikan Anda merawat, walau satu atau dua jam?',[1,2],'Buat daftar orang yang bisa dimintai tolong: saudara, tetangga, kader posyandu lansia, atau perawat kunjungan rumah. Minta bantuan untuk tugas kecil yang jelas.'],
 ['Apakah Anda masih sempat makan teratur dan minum cukup?',[1,2],'Siapkan makanan sederhana untuk Anda sendiri sekalian saat memasak untuk pasien. Taruh botol minum di dekat Anda.'],
 ['Apakah Anda merasa sedih, cemas, atau kewalahan hampir setiap hari?',[0,1],'Perasaan ini wajar dan Anda tidak sendirian. Ceritakan pada orang yang Anda percaya atau tenaga kesehatan. Bila terasa berat, hubungi Healing119 (telepon 119 lalu tekan 8).'],
 ['Minggu ini, apakah Anda punya waktu untuk diri sendiri?',[1,2],'Sisihkan waktu singkat setiap hari untuk hal yang Anda sukai, misalnya berjalan pagi, beribadah, atau menelepon teman.']];
const CEKOPT=['Ya','Kadang-kadang','Tidak'];
$('cdQs').innerHTML=`<form id="cdForm">${CEK.map((q,i)=>`<fieldset><legend>${i+1}. ${esc(q[0])}</legend><div class="btns">${CEKOPT.map((o,oi)=>`<label class="chk" style="margin:4px 12px 4px 0"><input type="radio" name="cd${i}" value="${oi}"> <span>${o}</span></label>`).join('')}</div></fieldset>`).join('')}<div class="btns"><button class="btn" type="submit">Lihat saran</button><button class="btn ghost" type="reset">Kosongkan</button></div></form>`;
$('cdForm').addEventListener('submit',e=>{e.preventDefault();const tips=[];let n=0;CEK.forEach((q,i)=>{const s=document.querySelector(`input[name=cd${i}]:checked`);if(!s)return;n++;if(q[1].includes(+s.value))tips.push(q[2])});
 $('cdOut').innerHTML=!n?'<p class="small">Pilih jawaban dulu, boleh sebagian.</p>':`<div class="note ok" role="status">${tips.length?'<b>Beberapa hal yang bisa dicoba:</b><ul>'+tips.map(t=>`<li>${esc(t)}</li>`).join('')+'</ul>':'<b>Terima kasih sudah meluangkan waktu.</b> Tetap jaga diri Anda, karena pasien membutuhkan Anda dalam keadaan sehat.'}<p class="small" style="margin:6px 0 0;color:inherit">Ini bukan tes dan bukan diagnosis. Jawaban tidak disimpan.</p></div>`});
$('cdForm').addEventListener('reset',()=>{$('cdOut').innerHTML=''});

/* ===== BAB 7: TANYA NUTRIBESTIE ===== */
let chat=[],chatServer=false;
const DANGER=['pelo','mencong','lemah sebelah','lemah sesisi','lumpuh mendadak','tidak sadar','pingsan','kejang','sesak','tersedak parah','tersedak berat','tidak bisa bernapas','tidak bisa napas','membiru','muntah darah','nyeri dada','sakit kepala hebat'];
const SELF=['bunuh diri','ingin mati','mengakhiri hidup','menyakiti diri','melukai diri'];
const SOSMSG='Ini terdengar seperti kondisi darurat. Segera bawa ke IGD terdekat atau hubungi 119 sekarang. Jangan menunggu jawaban aplikasi.';
const SELFMSG='Terima kasih sudah bercerita. Anda tidak sendirian. Segera hubungi Healing119 (telepon 119 lalu tekan 8, atau healing119.id), atau minta orang terdekat menemani sekarang. Bila ada bahaya langsung, hubungi 119.';
function sosCheck(q){const t=q.toLowerCase();if(SELF.some(w=>t.includes(w)))return SELFMSG;if(DANGER.some(w=>t.includes(w)))return SOSMSG;return null}
function drawChat(extra){$('chatLog').innerHTML='<div class="msg a">Hai, aku NutriBestie. Tanyakan apa saja tentang label pangan: komposisi, gula, natrium, bahan tambahan, atau alergen. Untuk keputusan diet pasien, tetap tanyakan ke ahli gizi ya.</div>'+chat.map(m=>`<div class="msg ${m.role==='user'?'u':m.sos?'sos':'a'}">${esc(m.content)}</div>`).join('')+(extra||'');$('chatLog').scrollTop=$('chatLog').scrollHeight}
function ctxText(){const p=[];if(isNPO())p.push('pasien tidak boleh makan atau minum lewat mulut');if(planOK()&&rx.lv)p.push('level tekstur IDDSI '+rx.lv);if(planOK()&&rx.cair)p.push('level minuman IDDSI '+rx.cair);if(rx.naLim)p.push('batas natrium '+rx.naLim+' mg/hari');if(rx.alg)p.push('pantangan: '+rx.alg);return p.length?'\nRencana diet dari tenaga kesehatan (jangan diubah, hanya untuk mengingatkan): '+p.join('; ')+'.':''}
async function ask(q){q=q.trim();if(!q)return;const s=sosCheck(q);
 if(s){chat.push({role:'user',content:q},{role:'assistant',content:s,sos:true});$('chatIn').value='';drawChat();return}
 if(!chatServer){drawChat('<div class="msg err">Tanya otomatis belum tersedia di alamat ini. Tekan "Salin untuk AI saya" lalu tempel di aplikasi AI Anda.</div>');return}
 if(!$('chatOk').checked){drawChat('<div class="msg err">Centang persetujuan di kolom "Sebelum bertanya" terlebih dahulu.</div>');return}
 if(!navigator.onLine){drawChat('<div class="msg err">Perangkat sedang luring. Tanya otomatis butuh internet.</div>');return}
 chat.push({role:'user',content:q});$('chatIn').value='';$('chatSend').disabled=true;
 drawChat('<div class="msg a typing" aria-label="NutriBestie sedang mengetik"><span></span><span></span><span></span></div>');
 const body={consent:true,messages:chat.filter(m=>!m.sos).map(m=>({role:m.role,content:m.content})).slice(-10)};
 if($('chatCtx').checked)body.context={lv:planOK()?rx.lv:'',cair:planOK()?rx.cair:'',naLim:rx.naLim,alg:rx.alg,npo:isNPO()};
 try{const r=await fetch('api/chat.php',{method:'POST',headers:{'Content-Type':'application/json',...codeHdr()},body:JSON.stringify(body)});let j=null;try{j=await r.json()}catch(e){}
  if(r.status===401)throw new Error('Kode akses server kosong atau salah. Isi di halaman Data saya.');
  if(!r.ok||!j||!j.reply)throw new Error((j&&j.error)||'Tanya jawab otomatis tidak tersedia saat ini.');
  chat.push({role:'assistant',content:j.reply,sos:!!j.emergency});drawChat()}
 catch(err){chat.pop();$('chatIn').value=q;drawChat(`<div class="msg err">${esc(err.message)}</div>`)}
 finally{$('chatSend').disabled=false}}
$('chatForm').addEventListener('submit',e=>{e.preventDefault();ask($('chatIn').value)});
$('chatIn').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();ask($('chatIn').value)}});
$('chips').addEventListener('click',e=>{if(e.target.tagName==='BUTTON'){$('chatIn').value=e.target.textContent;$('chatIn').focus()}});
$('chatClear').addEventListener('click',()=>{chat=[];drawChat()});
$('chatCopy').addEventListener('click',()=>{const q=$('chatIn').value.trim();if(!q){flash($('chatCopyMsg'),'Ketik pertanyaan dulu di kolom pertanyaan.');return}
 const s=sosCheck(q);if(s){chat.push({role:'user',content:q},{role:'assistant',content:s,sos:true});$('chatIn').value='';drawChat();return}
 copyText(NB_RULES+($('chatCtx').checked?ctxText():'')+'\n\nPertanyaan saya: '+q,$('chatCopyMsg'))});
drawChat();
if(location.protocol!=='file:'&&navigator.onLine){
 fetch('api/label.php',{method:'GET',cache:'no-store'}).then(r=>{if(r.status===405)$('srvBlock').hidden=false}).catch(()=>{});
 fetch('api/chat.php',{method:'GET',cache:'no-store'}).then(r=>{if(r.status===405){chatServer=true;$('chatSrv').hidden=false}}).catch(()=>{})}

/* ===== KONTROL (P5) dan RINGKASAN ===== */
let visits=store.get('visits',[]);
$('vQIdeas').addEventListener('click',e=>{if(e.target.tagName!=='BUTTON')return;const t=$('vQs');t.value=(t.value.trim()?t.value.trim()+'\n':'')+e.target.textContent});
$('vAdd').addEventListener('click',()=>{const d=$('vDate').value;if(!d){$('vMsg').innerHTML='<span class="err">Isi tanggal kontrol.</span>';return}
 visits.push({id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),d,t:$('vTime').value,place:$('vPlace').value.trim().slice(0,120),who:$('vWho').value.trim().slice(0,120),qs:$('vQs').value.split('\n').map(s=>s.trim()).filter(Boolean).slice(0,20).map(s=>s.slice(0,200)),done:false});
 store.set('visits',visits);['vDate','vTime','vPlace','vWho','vQs'].forEach(id=>$(id).value='');flash($('vMsg'),'Jadwal tersimpan.');changed()});
const nextVisit=()=>visits.filter(v=>!v.done&&v.d>=today).sort((a,b)=>(a.d+(a.t||'')).localeCompare(b.d+(b.t||'')))[0]||null;
const icsEsc=s=>String(s).replace(/\\/g,'\\\\').replace(/;/g,'\\;').replace(/,/g,'\\,').replace(/\r?\n/g,'\\n');
function icsFold(l){const out=[];let s=l;while(s.length>72){out.push(s.slice(0,72));s=' '+s.slice(72)}out.push(s);return out.join('\r\n')}
function makeICS(v){const ymd=v.d.replace(/-/g,''),stamp=new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z';let st,en;
 if(v.t){const[h,mi]=v.t.split(':').map(Number);st='DTSTART:'+ymd+'T'+String(h).padStart(2,'0')+String(mi).padStart(2,'0')+'00';const eh=h+1;en=eh>=24?'DTEND:'+addDays(v.d,1).replace(/-/g,'')+'T'+String(eh-24).padStart(2,'0')+String(mi).padStart(2,'0')+'00':'DTEND:'+ymd+'T'+String(eh).padStart(2,'0')+String(mi).padStart(2,'0')+'00'}
 else{st='DTSTART;VALUE=DATE:'+ymd;en='DTEND;VALUE=DATE:'+addDays(v.d,1).replace(/-/g,'')}
 const desc=(v.who?'Bertemu: '+v.who+'\n':'')+(v.qs.length?'Pertanyaan:\n'+v.qs.map((q,i)=>(i+1)+'. '+q).join('\n')+'\n':'')+'Bawa ringkasan SANTAP.';
 return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//SANTAP//Buku Rawat//ID','CALSCALE:GREGORIAN','BEGIN:VEVENT','UID:'+v.id+'@santap','DTSTAMP:'+stamp,st,en,'SUMMARY:'+icsEsc('Kontrol'+(v.place?': '+v.place:'')),...(v.place?['LOCATION:'+icsEsc(v.place)]:[]),'DESCRIPTION:'+icsEsc(desc),'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+icsEsc('Besok kontrol. Siapkan ringkasan SANTAP.'),'TRIGGER:-P1D','END:VALARM','END:VEVENT','END:VCALENDAR'].map(icsFold).join('\r\n')+'\r\n'}
function renderVisits(){const list=visits.slice().sort((a,b)=>{const fa=a.done||a.d<today,fb=b.done||b.d<today;if(fa!==fb)return fa?1:-1;return fa?b.d.localeCompare(a.d):a.d.localeCompare(b.d)});
 $('vList').innerHTML=list.length?list.map(v=>{const past=v.done||v.d<today;return `<div class="card" style="background:var(--bg)"><p style="margin:0"><b>${esc(longDate(v.d))}${v.t?', pukul '+esc(v.t):''}</b> ${past?'<span class="pill net">Lewat atau selesai</span>':'<span class="pill">Akan datang</span>'}</p><p class="small" style="margin:4px 0">${esc(v.place||'Tempat belum diisi')}${v.who?' · '+esc(v.who):''}</p>${v.qs.length?`<ol style="margin:6px 0 6px 18px;padding:0">${v.qs.map(q=>`<li>${esc(q)}</li>`).join('')}</ol>`:''}<div class="btns noprint"><button class="btn sm" type="button" data-ics="${esc(v.id)}">Tambah ke kalender</button>${past?'':`<button class="btn ghost sm" type="button" data-vdone="${esc(v.id)}">Tandai selesai</button>`}<button class="btn ghost sm" type="button" data-vdel="${esc(v.id)}">Hapus</button></div></div>`}).join(''):'<p class="small">Belum ada jadwal kontrol.</p>'}
$('vList').addEventListener('click',e=>{const t=e.target.dataset;const v=visits.find(x=>x.id===(t.ics||t.vdone||t.vdel));if(!v)return;
 if(t.ics){download('kontrol-'+v.d+'.ics',makeICS(v),'text/calendar;charset=utf-8');return}
 if(t.vdone)v.done=true;if(t.vdel)visits=visits.filter(x=>x!==v);store.set('visits',visits);changed()});
function summary(){const ds=days7(),t=target(),lines=[];const L=(...a)=>lines.push(...a);
 L('RINGKASAN SANTAP ('+today+')','');
 L('Rencana makan dan minum');
 L('  Cara makan: '+(isNPO()?'TIDAK BOLEH LEWAT MULUT (NPO atau selang)':'lewat mulut'));
 L('  Status rencana: '+STATUS_TXT[rx.status]+(rx.by?'; ditetapkan oleh '+rx.by:'')+(rx.date?' pada '+rx.date:''));
 if(!isNPO()&&rx.status!=='none')L('  Makanan: '+(rx.lv?'level IDDSI '+rx.lv+' ('+LV[rx.lv][0]+')':'tidak tercatat')+'; minuman: '+(rx.cair?'level '+rx.cair+' ('+CAIR[rx.cair]+')':'tidak tercatat'));
 L('  Batas natrium: '+(rx.naLim?rx.naLim+' mg/hari':'belum ditetapkan')+(rx.alg?'; pantangan: '+rx.alg:''));
 if(!isNPO())L('  Target minum: '+(t?t+' gelas/hari'+(rx.gelasMl?' ('+rx.gelasMl+' ml per gelas)':''):'belum ditetapkan'));
 if(rx.warfarin)L('  Warfarin: tercatat di resep (pengingat vitamin K aktif)');
 L('');
 if(!isNPO())L('Minum 7 hari terakhir (gelas)','  '+ds.map(d=>dm(d)+': '+(drink[d]||0)+(t?'/'+t:'')).join('; '),'');
 const oc=ds.reduce((s,d)=>s+ORAL.filter(([k])=>(oral[d]||{})[k]).length,0);L('Perawatan mulut 7 hari terakhir: '+oc+' dari 21 kali tercatat','');
 if(!isNPO()){const last=meals.filter(m=>ds.includes(m.d)),avg=last.length?Math.round(last.reduce((s,m)=>s+100-m.s,0)/last.length):null;L('Sisa makan 7 hari terakhir',avg===null?'  Belum ada catatan':`  ${last.length} kali makan tercatat, rata-rata ${avg}% porsi dimakan`,...last.filter(m=>m.n).map(m=>`  ${m.d} ${m.t}: ${m.n}`),'')}
 const sc=weights.filter(w=>w.src==='scale').sort((a,b)=>a.d.localeCompare(b.d)),es=weights.filter(w=>w.src==='est').sort((a,b)=>a.d.localeCompare(b.d)),ws=weightStats();
 L('Berat badan hasil timbang',...(sc.length?sc.slice(-6).map(w=>`  ${w.d}: ${fmt(w.kg)} kg${w.n?' ('+w.n+')':''}`):['  Belum ada']));
 if(ws&&ws.n>1)L(`  Perubahan sejak ${ws.first.d}: ${sgn(ws.dFirst)} kg (${sgn(ws.pFirst)}%)`);
 if(es.length)L('Berat badan PERKIRAAN (bukan timbang)',...es.slice(-3).map(w=>`  ${w.d}: ${fmt(w.kg)} kg (${w.n||'perkiraan'})`));
 L('');
 L('Perkiraan ukur tubuh (Bab 1)',est.tb!=null?`  Tinggi: ${fmt(est.tb)} cm (${REG[est.tbK][0]}; ${ST[REG[est.tbK][4]]})`:'  Tinggi: belum ada angka dari formula yang boleh dipakai',est.bb!=null?`  Berat: ${fmt(est.bb)} kg (${REG[est.bbK][0]}; ${ST[REG[est.bbK][4]]}; ${REG[est.bbK][3]})`:'  Berat: belum ada angka dari formula yang boleh dipakai',est.imt!=null?`  IMT: ${fmt(est.imt)} dari ${est.imtSrc} (Kemenkes: ${est.k}; Asia Pasifik: ${est.ap})`:'  IMT: belum dapat dihitung','  Formula belum diverifikasi tidak dicantumkan.','');
 if(rx.warfarin){const w=vkWeeks();L('Porsi sayur hijau per minggu (vitamin K)','  '+w.map((x,i)=>(i===3?'minggu ini':'mulai '+x.s)+': '+x.tot+' porsi ('+x.n+' hari tercatat)').join('; '),'')}
 L('Produk kemasan yang dicek (NutriBestie)',...(prods.length?prods.slice(0,10).map(p=>`  ${p.nm}: natrium ${p.na==null?'-':Math.round(p.na)+' mg'}, gula ${p.s==null?'-':fmt(p.s)+' g'}${(p.f||[]).length?'; '+[...new Set(p.f)].join('; '):''}`):['  Belum ada']),'');
 const nv=nextVisit();if(nv)L('Kontrol berikutnya: '+nv.d+(nv.t?' '+nv.t:'')+(nv.place?', '+nv.place:''),...nv.qs.map((q,i)=>`  ${i+1}. ${q}`),'');
 L('Dibuat dengan SANTAP '+VER+'. Catatan pengasuh, bukan diagnosis. Angka ukur tubuh adalah perkiraan formula.');
 const txt=lines.join('\n');$('sum').textContent=txt;return txt}
$('copy').addEventListener('click',()=>copyText($('sum').textContent,$('cpMsg')));
$('sumPrint').addEventListener('click',()=>window.print());

/* ===== DATA SAYA ===== */
const SHAPE={vals:'o',rx:'o',meals:'a',prods:'a',drink:'o',weights:'a',oral:'o',vitk:'o',visits:'a',plan:'o',class:'o',times:'o',expert:'b',theme:'s'};
$('expBtn').addEventListener('click',()=>{const data={};Object.keys(SHAPE).forEach(k=>{const v=store.get(k,undefined);if(v!==undefined)data[k]=v});download('santap-cadangan-'+today+'.json',JSON.stringify({app:'SANTAP',versi:VER,dibuat:new Date().toISOString(),data},null,1),'application/json');flash($('expMsg'),'Cadangan diunduh. Kode akses server tidak ikut disimpan.')});
function validImport(o){if(!o||o.app!=='SANTAP'||!o.data||typeof o.data!=='object'||Array.isArray(o.data))return 'Bukan file cadangan SANTAP.';
 for(const[k,v]of Object.entries(o.data)){const s=SHAPE[k];if(!s)return 'Isi file tidak dikenali: '+k;if(s==='a'&&!Array.isArray(v))return 'Bagian '+k+' rusak.';if(s==='o'&&(typeof v!=='object'||v===null||Array.isArray(v)))return 'Bagian '+k+' rusak.';if(s==='b'&&typeof v!=='boolean')return 'Bagian '+k+' rusak.';if(s==='s'&&typeof v!=='string')return 'Bagian '+k+' rusak.'}return null}
$('impIn').addEventListener('change',e=>{const f=e.target.files[0];e.target.value='';if(!f)return;if(f.size>2e6){$('impMsg').textContent='File terlalu besar untuk cadangan SANTAP.';return}
 const rd=new FileReader();rd.onload=()=>{let o;try{o=JSON.parse(rd.result)}catch(err){$('impMsg').textContent='File rusak atau bukan JSON.';return}const bad=validImport(o);if(bad){$('impMsg').textContent=bad;return}
  Object.keys(SHAPE).forEach(k=>store.del(k));Object.entries(o.data).forEach(([k,v])=>store.set(k,v));$('impMsg').textContent='Cadangan dipulihkan. Memuat ulang...';setTimeout(()=>location.reload(),600)};rd.readAsText(f)});
let wipeArm=false;$('wipe').addEventListener('click',()=>{if(!wipeArm){wipeArm=true;$('wipe').textContent='Tekan sekali lagi untuk menghapus';setTimeout(()=>{wipeArm=false;$('wipe').textContent='Hapus semua data di perangkat ini'},6000);return}
 KEYS.forEach(k=>store.del(k));$('wipeMsg').textContent='Semua data terhapus. Memuat ulang...';setTimeout(()=>location.reload(),600)});
$('accCode').value=store.get('code','');
$('accSave').addEventListener('click',()=>{const c=$('accCode').value.trim().slice(0,100);if(c)store.set('code',c);else store.del('code');flash($('accMsg'),c?'Kode disimpan di perangkat ini.':'Kode dihapus.')});
$('regRows').innerHTML=Object.keys(REG).map(k=>{const r=REG[k];return `<tr><td>${esc(r[0])}</td><td>${esc(r[1])}</td><td>${esc(r[2])}</td><td>${esc(r[3])}</td><td><span class="pill ${r[4]}">${ST[r[4]]}</span></td></tr>`}).join('');

/* ===== HARI INI ===== */
let times=Object.assign({pagi:'07:00',siang:'12:00',malam:'18:00'},store.get('times',{}));
[['tmPagi','pagi'],['tmSiang','siang'],['tmMalam','malam']].forEach(([id,k])=>{$(id).value=times[k];$(id).addEventListener('change',()=>{if(/^\d\d:\d\d$/.test($(id).value)){times[k]=$(id).value;store.set('times',times);renderToday()}})});
const plus30=t=>{const[h,m]=t.split(':').map(Number);const x=h*60+m+30;return String(Math.floor(x/60)%24).padStart(2,'0')+':'+String(x%60).padStart(2,'0')};
const SISA=[[0,'Habis'],[25,'Sisa ¼'],[50,'Sisa ½'],[75,'Sisa ¾'],[100,'Tidak dimakan']];
const glass=f=>`<svg viewBox="0 0 34 40" aria-hidden="true"><path d="M5 4h24l-3 32H8z" ${f?'fill="#046670"':'fill="none" stroke="currentColor" stroke-width="2" opacity=".45"'}/></svg>`;
function renderToday(){const npo=isNPO(),t=target(),c=drink[today]||0;
 $('tDate').textContent=longDate(today);
 const ch=[];if(npo)ch.push('<span class="pill bad">Tidak boleh lewat mulut</span>');
 else if(!planOK())ch.push('<span class="pill warn">Belum ada rencana tertulis</span> <a href="#tekstur">Isi Bab 2</a>');
 else{if(rx.lv)ch.push(`<span class="pill">Makanan IDDSI ${esc(rx.lv)}</span>`);if(rx.cair)ch.push(`<span class="pill">Minuman IDDSI ${esc(rx.cair)}</span>`);ch.push(rx.status==='confirm'?'<span class="pill warn">Perlu konfirmasi tenaga kesehatan</span>':`<span class="small">dari ${esc(rx.by)}, ${esc(rx.date)}</span>`)}
 $('tPlan').innerHTML=ch.join(' ');
 $('tNpo').hidden=!npo;$('tDrinkCard').hidden=npo;
 $('tDrinkNum').innerHTML=`${c}<small> ${t?'/ '+t+' gelas':'gelas'}</small>`;
 const n=Math.min(12,Math.max(t||6,c));$('tGlasses').innerHTML=[...Array(n)].map((_,i)=>glass(i<c)).join('');$('tGlasses').setAttribute('aria-label',`${c} gelas${t?' dari target '+t:''}`);
 $('tDrinkNote').textContent=t?(c>=t?'Target hari ini tercapai.':`Kurang ${t-c} gelas dari target tenaga kesehatan.`):'Target minum belum diisi tenaga kesehatan (Bab 2). Tetap catat setiap gelas.';
 const now=new Date(),hm=String(now.getHours()).padStart(2,'0')+':'+String(now.getMinutes()).padStart(2,'0'),o=oral[today]||{};
 const slots=[];[['pagi','Pagi','p'],['siang','Siang','s'],['malam','Malam','m']].forEach(([k,nm,ok])=>{slots.push({tm:times[k],type:'meal',slot:nm});slots.push({tm:plus30(times[k]),type:'oral',key:ok,slot:nm})});
 const ws=weightStats(),weighed=!!(ws&&ws.last.d>addDays(today,-7));
 slots.forEach(s=>{s.done=s.type==='meal'?(npo||!!mealToday(s.slot)):!!o[s.key]});
 let nowIdx=-1;slots.forEach((s,i)=>{if(!s.done&&s.tm<=hm)nowIdx=i});if(nowIdx<0)nowIdx=slots.findIndex(s=>!s.done);
 $('tSched').innerHTML=slots.map((s,i)=>{const cl='slot'+(s.done?' done':'')+(i===nowIdx?' now':'');
  if(s.type==='meal'){const m=mealToday(s.slot);const what=npo?`Makan ${s.slot.toLowerCase()} lewat selang`:`Makan ${s.slot.toLowerCase()}`;
   const act=npo?'<span class="small" style="color:inherit">Ikuti jadwal tim kesehatan</span>':m?`<span>Dimakan ${100-m.s}%</span><button class="qbtn" type="button" data-unmeal="${s.slot}">Ubah</button>`:SISA.map(([v,l])=>`<button class="qbtn" type="button" data-meal="${s.slot}" data-sisa="${v}">${l}</button>`).join('');
   return `<div class="${cl}"><span class="tm">${s.tm.replace(':','.')}</span><span class="what"><b>${what}</b>${!npo&&!m?' <span class="small" style="color:inherit">berapa yang tersisa?</span>':''}</span><div class="act">${act}</div></div>`}
  return `<div class="${cl}"><span class="tm">${s.tm.replace(':','.')}</span><span class="what"><b>Bersihkan mulut</b></span><div class="act"><button class="qbtn" type="button" data-toral="${s.key}" aria-pressed="${!!o[s.key]}">${o[s.key]?'Sudah':'Tandai sudah'}</button></div></div>`}).join('')+
  `<div class="slot${weighed?' done':''}"><span class="tm">Mingguan</span><span class="what"><b>Timbang berat badan</b></span><div class="act">${weighed?`<span>${fmt(ws.last.kg)} kg (${dm(ws.last.d)})</span>`:'<a class="qbtn" href="#harian" style="display:inline-flex;align-items:center;text-decoration:none">Catat berat</a>'}</div></div>`;
 const nv=nextVisit();$('tVisit').innerHTML=`<h3>Kontrol berikutnya</h3>${nv?`<p class="big" style="font-size:22px">${esc(longDate(nv.d))}</p><p class="small">${esc(nv.place||'')}${nv.t?' · '+esc(nv.t):''}${nv.qs.length?' · '+nv.qs.length+' pertanyaan siap':''}</p>`:'<p class="small">Belum ada jadwal.</p>'}<a href="#kontrol">Atur jadwal dan ringkasan</a>`;
 $('tWeight').innerHTML=`<h3>Berat badan</h3>${ws?`<p class="big" style="font-size:24px">${fmt(ws.last.kg)} kg</p><p class="small">Timbang ${dm(ws.last.d)}${ws.prev?`, ${sgn(ws.dPrev)} kg dari timbang sebelumnya`:''}.</p>`:'<p class="small">Belum ada hasil timbang.</p>'}<a href="#harian">Lihat grafik</a>`;
 $('tVitK').hidden=!rx.warfarin;if(rx.warfarin){const w=vkWeeks();$('tVitK').innerHTML=`<h3>Sayur hijau minggu ini</h3><p class="small">${w[3].tot} porsi dari ${w[3].n} hari tercatat. Minggu lalu ${w[2].tot} porsi. Usahakan jumlahnya mirip.</p><a href="#harian">Catat porsi</a>`}
 const done=MODS.filter(m=>cls[m.id]&&cls[m.id].done).length,nx=MODS.find(m=>!(cls[m.id]&&cls[m.id].done));
 $('tClass').innerHTML=`<h3>Kelas pengasuh</h3><p class="small">${done} dari ${MODS.length} materi selesai.${nx?' Berikutnya: '+esc(nx.t)+'.':''}</p><a href="#kelas">Belajar 3 menit</a> &middot; <a href="#cekDiri">Cek diri pengasuh</a>`}
$('tSched').addEventListener('click',e=>{const d=e.target.dataset;if(d.meal&&!isNPO()){meals.push({d:today,t:d.meal,s:+d.sisa,n:''});store.set('meals',meals);changed()}
 else if(d.unmeal){meals=meals.filter(m=>!(m.d===today&&m.t===d.unmeal));store.set('meals',meals);changed()}
 else if(d.toral){toggleOral(today,d.toral)}});

/* ===== ROUTER, TEMA, PWA ===== */
const PAGES=[...document.querySelectorAll('main section')];
const TABMAP={hari:'hari',harian:'harian',label:'label',tanya:'tanya'};
let firstNav=true;
function go(id){let tgt=null;if(!PAGES.some(p=>p.id===id)){const el=id&&document.getElementById(id);const sec=el&&el.closest('main section');if(sec){tgt=el;id=sec.id}else id='hari'}
 const pg=PAGES.find(p=>p.id===id);PAGES.forEach(p=>{const on=p===pg;p.hidden=!on;if(on){p.classList.remove('page');void p.offsetWidth;p.classList.add('page')}});
 const kind=pg.hasAttribute('data-bab')?'bab':(pg.dataset.kind||'info');document.body.dataset.kind=kind;
 document.querySelectorAll('.babnav a').forEach(a=>a.getAttribute('href')==='#'+id?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
 const tab=TABMAP[id]||(id==='hari'?'hari':'buku');
 document.querySelectorAll('.tabbar a').forEach(a=>{const h=a.getAttribute('href').slice(1);h===tab?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')});
 document.querySelectorAll('.topnav a').forEach(a=>{const h=a.getAttribute('href').slice(1);const cur=h===id||(a.dataset.group==='buku'&&(kind==='bab'||id==='buku'));cur?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')});
 document.title=(id==='hari'?'SANTAP: Hari ini':(pg.dataset.title||id)+' | SANTAP');
 if(id==='kontrol')summary();if(id==='hari')renderToday();if(id==='menu')renderPlan();
 if(tgt){if(tgt.tagName==='DETAILS')tgt.open=true;tgt.scrollIntoView()}else window.scrollTo(0,0);
 if(!firstNav)$('isi').focus({preventScroll:true});firstNav=false}
window.addEventListener('hashchange',()=>go(location.hash.slice(1)));
function applyTheme(t){if(t)document.documentElement.dataset.theme=t;const dark=document.documentElement.dataset.theme==='dark'||(!document.documentElement.dataset.theme&&matchMedia('(prefers-color-scheme: dark)').matches);$('themeLbl').textContent=dark?'Terang':'Gelap';return dark}
applyTheme(store.get('theme',null));
$('themeBtn').addEventListener('click',()=>{const next=applyTheme()?'light':'dark';store.set('theme',next);applyTheme(next)});
$('sosBtn').addEventListener('click',()=>{const o=$('sosPanel').hidden;$('sosPanel').hidden=!o;$('sosBtn').setAttribute('aria-expanded',String(o));if(o)window.scrollTo(0,0)});
function net(){$('netChip').hidden=navigator.onLine}window.addEventListener('online',net);window.addEventListener('offline',net);net();
let deferredPrompt=null;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredPrompt=e;$('tInstall').hidden=false});
$('installBtn').addEventListener('click',async()=>{if(!deferredPrompt)return;deferredPrompt.prompt();try{await deferredPrompt.userChoice}catch(e){}deferredPrompt=null;$('tInstall').hidden=true});
const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
if(/iphone|ipad|ipod/i.test(navigator.userAgent)&&!standalone){$('tInstall').hidden=false;$('installBtn').hidden=true;$('tInstall').insertAdjacentHTML('beforeend','<p class="small">Di iPhone: buka di Safari, tekan tombol Bagikan, lalu pilih <b>Tambah ke Layar Utama</b>.</p>')}
if('serviceWorker' in navigator&&location.protocol!=='file:'){
 let reloading=false,asked=false;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(reloading||!asked)return;reloading=true;location.reload()});
 navigator.serviceWorker.register('sw.js').then(reg=>{const show=w=>{$('updBar').hidden=false;$('updBtn').onclick=()=>{asked=true;w.postMessage({type:'SKIP_WAITING'})}};
  if(reg.waiting&&navigator.serviceWorker.controller)show(reg.waiting);
  reg.addEventListener('updatefound',()=>{const w=reg.installing;w&&w.addEventListener('statechange',()=>{if(w.state==='installed'&&navigator.serviceWorker.controller)show(w)})})}).catch(()=>{})}

onChange(calcAll);onChange(showLv);onChange(renderHarian);onChange(renderProds);onChange(renderLabel);onChange(renderClass);onChange(renderVisits);onChange(()=>{if(!$('menu').hidden)renderPlan()});onChange(()=>{if(!$('kontrol').hidden)summary()});onChange(renderToday);
setInterval(()=>{const t=iso(new Date());if(t!==today){today=t;changed()}else if(!$('hari').hidden)renderToday()},60000);
loadRxForm();rebuildUkur();renderPlan();changed();summary();go(location.hash.slice(1));
window.__santap={TB,BB,REG,usable,imt,kemenkes,asiapas,nutriLevel,findTerms,validateRx,makeICS,weightStats,summary,sosCheck,cleanLabel,validImport,vkWeeks,get rx(){return rx},get est(){return est},VER};
