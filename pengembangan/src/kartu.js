/* ===== KARTU DARURAT, PENGINGAT KALENDER, UKURAN TAMPILAN, BACAKAN MATERI (6.4.0) ===== */
/* Kartu darurat: hanya menyalin yang diisi keluarga dan rencana yang sudah dicatat. Tidak ada saran obat. */
const KF=['kNama','kLahir','kStroke','kRS','kDok','kCn1','kCt1','kCn2','kCt2','kCn3','kCt3','kObat','kAlergi','kCat'];
let card=store.get('card',{});if(!card||typeof card!=='object'||Array.isArray(card))card={};
KF.forEach(id=>{if(typeof card[id]==='string')$(id).value=card[id]});
const telOk=t=>/^\+?[0-9 ()-]{6,20}$/.test(t)&&t.replace(/\D/g,'').length>=6;
function cardData(){const c={};KF.forEach(id=>c[id]=($(id).value||'').trim());return c}
function cardText(c){const out=[],L=(...x)=>out.push(...x);const add=(k,v)=>{if(v)L(k+': '+v)};
 L('KARTU DARURAT PASIEN (SANTAP)');add('Nama',c.kNama);add('Tahun lahir',c.kLahir);add('Stroke terakhir',c.kStroke?longDate(c.kStroke):'');add('RS atau tempat kontrol',c.kRS);add('Penanggung jawab',c.kDok);
 L('');L('Rencana makan dan minum');
 if(isNPO())L('  TIDAK BOLEH MAKAN ATAU MINUM LEWAT MULUT (NPO atau selang)');
 else if(rx.status==='none'||(!rx.lv&&!rx.cair))L('  Belum ada rencana tertulis');
 else L(`  Makanan: ${rx.lv?'level IDDSI '+rx.lv+' ('+LV[rx.lv][0]+')':'tidak tercatat'}; minuman: ${rx.cair?'level '+rx.cair+' ('+CAIR[rx.cair]+')':'tidak tercatat'}${rx.status==='confirm'?' (perlu konfirmasi)':''}`);
 if(rx.alg)L('  Pantangan makanan: '+rx.alg);if(rx.warfarin)L('  Memakai warfarin (tercatat di resep)');
 L('');L('Obat yang sedang diminum (disalin keluarga dari resep)');const ob=c.kObat.split('\n').map(x=>x.trim()).filter(Boolean);L(...(ob.length?ob.map(o=>'  - '+o):['  Belum diisi']));
 L('Alergi: '+(c.kAlergi||'belum diisi'));if(c.kCat)L('Catatan: '+c.kCat);
 const ct=[1,2,3].map(i=>[c['kCn'+i],c['kCt'+i]]).filter(x=>x[0]||x[1]);L('');L('Kontak keluarga');L(...(ct.length?ct.map(x=>'  '+[x[0],x[1]].filter(Boolean).join(': ')):['  Belum diisi']));
 L('');L('Dibuat '+longDate(today)+'. Data dari keluarga, bukan rekam medis.');return out.join('\n')}
function renderCard(){const c=cardData(),ob=c.kObat.split('\n').map(x=>x.trim()).filter(Boolean),ct=[1,2,3].map(i=>[c['kCn'+i],c['kCt'+i]]).filter(x=>x[0]||x[1]);
 const plan=isNPO()?'<p class="err" style="margin:0"><b>Tidak boleh makan atau minum lewat mulut.</b></p>':(rx.status==='none'||(!rx.lv&&!rx.cair))?'<p style="margin:0">Belum ada rencana tertulis.</p>':`<p style="margin:0">Makanan: <b>${rx.lv?'level '+esc(rx.lv)+' '+esc(LV[rx.lv][0]):'tidak tercatat'}</b>. Minuman: <b>${rx.cair?'level '+esc(rx.cair)+' '+esc(CAIR[rx.cair]):'tidak tercatat'}</b>${rx.status==='confirm'?' <span class="pill warn">perlu konfirmasi</span>':''}</p>`;
 $('kView').innerHTML=`<p class="eyebrow">Kartu darurat pasien</p><h2 style="margin-top:2px">${esc(c.kNama||'Nama belum diisi')}</h2>
 <p class="small" style="margin:0">${[c.kLahir?'Lahir '+esc(c.kLahir):'',c.kStroke?'Stroke terakhir '+esc(longDate(c.kStroke)):''].filter(Boolean).join(' · ')||'&nbsp;'}</p>
 <h3>Rencana makan dan minum</h3>${plan}${rx.alg?`<p style="margin:6px 0 0">Pantangan: <b>${esc(rx.alg)}</b></p>`:''}${rx.warfarin?'<p style="margin:6px 0 0"><b>Memakai warfarin</b> (tercatat di resep)</p>':''}
 <h3>Obat yang sedang diminum</h3>${ob.length?'<ul>'+ob.map(o=>`<li>${esc(o)}</li>`).join('')+'</ul>':'<p class="small">Belum diisi.</p>'}
 <h3>Alergi</h3><p style="margin:0">${esc(c.kAlergi||'Belum diisi')}</p>${c.kCat?`<h3>Catatan</h3><p style="margin:0">${esc(c.kCat)}</p>`:''}
 <h3>Kontak keluarga</h3>${ct.length?'<ul class="kct">'+ct.map(x=>`<li>${esc(x[0]||'Kontak')}${x[1]?(telOk(x[1])?` <a class="lbtn" href="tel:${esc(x[1].replace(/[^\d+]/g,''))}">${esc(x[1])}</a>`:` <span class="err">${esc(x[1])} (nomor tidak valid)</span>`):''}</li>`).join('')+'</ul>':'<p class="small">Belum diisi.</p>'}
 ${c.kRS||c.kDok?`<h3>Tempat kontrol</h3><p style="margin:0">${esc([c.kRS,c.kDok].filter(Boolean).join(', '))}</p>`:''}
 <p class="small" style="margin-top:12px">Data dari keluarga, bukan rekam medis. Tanda stroke mendadak: segera ke IGD atau hubungi 119.</p>`;
 const t=cardText(c);$('kWa').href='https://wa.me/?text='+encodeURIComponent(t);return t}
$('kForm').addEventListener('input',()=>{card=cardData();store.set('card',card);renderCard()});
$('kPrint').addEventListener('click',()=>window.print());
$('kCopy').addEventListener('click',()=>copyText(renderCard(),$('kMsg')));
if(navigator.share)$('kShare').hidden=false;$('kShare').addEventListener('click',()=>navigator.share({title:'Kartu darurat pasien',text:renderCard()}).catch(()=>{}));
onChange(()=>{if(!$('kartu').hidden)renderCard()});renderCard();
$('sosCard').addEventListener('click',()=>{$('sosPanel').hidden=true;const b=document.querySelector('[aria-controls=sosPanel]');if(b)b.setAttribute('aria-expanded','false')});

/* Pengingat lewat kalender HP (.ics berulang 90 hari) */
let remind=store.get('remind',{});if(!remind||typeof remind!=='object')remind={};
['rmDrinkT','rmOralT','rmWeighT','rmWeighD'].forEach(id=>{if(typeof remind[id]==='string')$(id).value=remind[id]});['rmDrink','rmOral','rmWeigh'].forEach(id=>{if(typeof remind[id]==='boolean')$(id).checked=remind[id]});
$('remCard').addEventListener('change',()=>{remind={};['rmDrinkT','rmOralT','rmWeighT','rmWeighD'].forEach(id=>remind[id]=$(id).value);['rmDrink','rmOral','rmWeigh'].forEach(id=>remind[id]=$(id).checked);store.set('remind',remind)});
const parseTimes=s=>[...new Set(String(s).split(/[,;\s]+/).map(x=>x.trim().replace('.',':')).filter(Boolean))];
const validTime=t=>/^([01]?\d|2[0-3]):[0-5]\d$/.test(t);
function remindICS(){const ev=[],bad=[],stamp=new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z',ymd=today.replace(/-/g,'');
 const add=(title,desc,t,rule)=>{const[h,m]=t.split(':').map(Number),hh=String(h).padStart(2,'0'),mm=String(m).padStart(2,'0'),eh=String(h).padStart(2,'0'),em=String(Math.min(m+15,59)).padStart(2,'0');
  ev.push(['BEGIN:VEVENT','UID:santap-'+title.replace(/\W/g,'').toLowerCase()+'-'+hh+mm+'-'+ymd+'@santap','DTSTAMP:'+stamp,`DTSTART:${ymd}T${hh}${mm}00`,`DTEND:${ymd}T${eh}${em}00`,rule,'SUMMARY:'+icsEsc(title),'DESCRIPTION:'+icsEsc(desc),'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+icsEsc(title),'TRIGGER:PT0M','END:VALARM','END:VEVENT'].map(icsFold).join('\r\n'))};
 const daily='RRULE:FREQ=DAILY;COUNT=90';
 if($('rmDrink').checked&&!isNPO()){const ts=parseTimes($('rmDrinkT').value);ts.forEach(t=>validTime(t)?add('SANTAP: waktunya minum','Beri minum sesuai level kekentalan dari tenaga kesehatan, lalu catat di SANTAP.',t,daily):bad.push(t))}
 if($('rmOral').checked){const ts=parseTimes($('rmOralT').value);ts.forEach(t=>validTime(t)?add('SANTAP: perawatan mulut','Bersihkan gigi, gusi, dan lidah pasien, lalu centang di SANTAP.',t,daily):bad.push(t))}
 if($('rmWeigh').checked){const t=$('rmWeighT').value||'07:00';validTime(t)?add('SANTAP: timbang berat badan','Timbang dengan timbangan yang sama, lalu catat di Bab 5.',t,'RRULE:FREQ=WEEKLY;BYDAY='+$('rmWeighD').value+';COUNT=13'):bad.push(t)}
 return{ev,bad}}
$('rmMake').addEventListener('click',()=>{const{ev,bad}=remindICS();
 if(bad.length){flash($('rmMsg'),'Jam tidak valid: '+bad.join(', ')+'. Tulis seperti 07:00, 13:30.');return}
 if(!ev.length){flash($('rmMsg'),isNPO()&&$('rmDrink').checked&&!$('rmOral').checked&&!$('rmWeigh').checked?'Pengingat minum tidak dibuat karena pasien tidak boleh lewat mulut.':'Pilih minimal satu pengingat.');return}
 download('santap-pengingat-'+today+'.ics',['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//SANTAP//Pengingat//ID','CALSCALE:GREGORIAN','X-WR-TIMEZONE:Asia/Jakarta',...ev,'END:VCALENDAR'].join('\r\n')+'\r\n','text/calendar;charset=utf-8');
 flash($('rmMsg'),`${ev.length} pengingat dibuat${isNPO()&&$('rmDrink').checked?' (pengingat minum dilewati karena pasien tidak boleh lewat mulut)':''}. Buka file di HP untuk memasukkannya ke kalender.`)});

/* Ukuran tampilan */
function applyFs(v){document.documentElement.dataset.fs=v||'';document.querySelectorAll('input[name=fs]').forEach(i=>i.checked=i.value===(v||''))}
applyFs(store.get('fs',''));document.querySelectorAll('input[name=fs]').forEach(i=>i.addEventListener('change',()=>{if(i.value)store.set('fs',i.value);else store.del('fs');applyFs(i.value)}));

/* Bacakan materi kelas dengan suara bawaan perangkat (bila ada suara bahasa Indonesia) */
const synth=window.speechSynthesis;let idVoice=null,speaking=null;
function pickVoice(){if(!synth)return;idVoice=synth.getVoices().find(v=>/^id(-|_|$)/i.test(v.lang))||null;document.querySelectorAll('.tts').forEach(e=>e.hidden=!idVoice)}
if(synth){pickVoice();synth.addEventListener?synth.addEventListener('voiceschanged',pickVoice):(synth.onvoiceschanged=pickVoice)}
onChange(pickVoice);
$('clsMods').addEventListener('click',e=>{const id=e.target.dataset.say;if(!id||!synth||!idVoice)return;
 if(speaking===id){synth.cancel();speaking=null;e.target.textContent='Bacakan materi';return}
 synth.cancel();document.querySelectorAll('[data-say]').forEach(b=>b.textContent='Bacakan materi');
 const box=e.target.closest('details').querySelector('.prose'),u=new SpeechSynthesisUtterance(box.innerText);u.voice=idVoice;u.lang=idVoice.lang;u.rate=.9;
 u.onend=u.onerror=()=>{speaking=null;e.target.textContent='Bacakan materi'};speaking=id;e.target.textContent='Berhenti membacakan';synth.speak(u)});
window.addEventListener('hashchange',()=>{if(synth&&speaking){synth.cancel();speaking=null}});
