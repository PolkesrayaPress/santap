/* SANTAP 6.0-beta2: Buku Rawat. Catatan tidak menetapkan tindakan klinis. */
(()=>{'use strict';
const el=id=>document.getElementById(id), e=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const bridge=window.SANTAP_V6_BRIDGE;
if(!bridge) throw new Error('SANTAP v5 baseline belum siap.');
const today=()=>new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10);
const validDate=(d,allowFuture=false)=>/^\d{4}-\d{2}-\d{2}$/.test(d)&&!Number.isNaN(Date.parse(d+'T00:00:00Z'))&&new Date(d+'T00:00:00Z').toISOString().slice(0,10)===d&&(allowFuture||d<=today());
const read=(key,fallback)=>window.SANTAP_STORAGE_HEALTH.read(localStorage,key,fallback);
const save=(key,val)=>{if(window.SANTAP_STORAGE_HEALTH.isLocked()||window.SANTAP_TAB_GUARD?.isLocked())return false;try{localStorage.setItem('pulih_'+key,JSON.stringify(val));return true}catch{return false}};
const num=(n,min,max)=>{const raw=String(n).trim();if(!/^(?:\d+)(?:\.\d+)?$/.test(raw))return null;const v=Number(raw);return Number.isFinite(v)&&v>=min&&v<=max?v:null};
const text=(id,msg)=>{el(id).textContent=msg};
// Izin makan dan izin minum memerlukan level masing-masing dalam rencana yang dicatat.
const rxCore=rx=>rx.oralStatus==='oral'&&typeof rx.by==='string'&&Boolean(rx.by.trim())&&validDate(rx.date);
const hasFoodRx=()=>{const rx=bridge.getRx();return rxCore(rx)&&Boolean(rx.lv)};
const hasFluidRx=()=>{const rx=bridge.getRx();return rxCore(rx)&&Boolean(rx.cair)};
// Tanda tangan lokal untuk menunjukkan riwayat menu setelah rencana diubah.
// Ini bukan tanda tangan elektronik atau bukti persetujuan klinis.
const foodRxKey=rx=>JSON.stringify([rx.oralStatus,rx.by?.trim()||'',rx.date||'',rx.lv||'',rx.menu||'']);
const filterValid=(xs,test)=>Array.isArray(xs)?xs.filter(test).slice(-500):[];
let drinks=filterValid(read('drink',[]),x=>x&&validDate(x.d)&&Number.isFinite(x.ml)&&x.ml>0&&x.ml<=2000);
let checks=read('oralChecks',{});if(!checks||typeof checks!=='object'||Array.isArray(checks))checks={};
let weights=filterValid(read('weight',[]),x=>x&&validDate(x.d)&&Number.isFinite(x.kg)&&x.kg>=15&&x.kg<=350);
let vitk=filterValid(read('vitk',[]),x=>x&&validDate(x.d)&&typeof x.note==='string');
let visits=filterValid(read('visits',[]),x=>x&&validDate(x.d,true)&&typeof x.type==='string');
let plans=filterValid(read('menuPlans',[]),x=>x&&validDate(x.d,true)&&typeof x.food==='string');
let caregiver=read('care',{});if(!caregiver||typeof caregiver!=='object')caregiver={};
let warfarin=read('warfarin',false)===true;
let goal=read('drinkGoal',null);if(!Number.isFinite(goal)||goal<100||goal>5000)goal=null;
const AUTO_DATE_IDS=['drinkDate','weightDate','vitkDate','planDate'];
let lastAutoDate=today();
for(const id of AUTO_DATE_IDS)el(id).value=lastAutoDate;
const persist=(key,val,status)=>{if(!save(key,val)){text(status,'Penyimpanan penuh atau diblokir. Data baru tidak tersimpan.');return false}return true};
function refreshHome(){
 const rx=bridge.getRx();
 const parts=[];
 if(hasFoodRx())parts.push('makanan level '+rx.lv);else parts.push('makanan belum lengkap');
 if(hasFluidRx())parts.push('cairan level '+rx.cair);else parts.push('cairan belum lengkap');
 text('homeRx',rx.oralStatus==='nil'?'Rencana: tidak diizinkan melalui mulut':rxCore(rx)?'Rencana tercatat: '+parts.join(', '):'Rencana belum lengkap atau belum dikonfirmasi');
 const drink=drinks.filter(x=>x.d===today()).reduce((sum,x)=>sum+x.ml,0);const nmeals=bridge.getMeals().filter(x=>x.d===today()).length;
 text('homeDaily',`${nmeals} catatan makan, ${drink} ml minum tercatat`);text('todayMeals',nmeals+' kali');text('todayDrink',drink+' ml');
 const next=visits.filter(v=>v.d>=today()).sort((a,b)=>a.d.localeCompare(b.d))[0];text('homeControl',next?next.d+' · '+next.type:'Belum ada jadwal mendatang');
}
function renderDrinks(){
 const t=today(),day=drinks.filter(x=>x.d===t),total=day.reduce((s,x)=>s+x.ml,0),relation=goal===null?'Target tidak ditetapkan oleh tenaga kesehatan.':`Target tercatat ${goal} ml/hari (dari tenaga kesehatan); aplikasi tidak menentukan kecukupan.`;
 el('drinkSummary').innerHTML=`<p><b>Hari ini tercatat: ${total} ml</b></p>${!hasFluidRx()?'<p class="note">Pencatatan minum baru belum tersedia hingga level cairan dari rencana tenaga kesehatan dicatat. Riwayat lama tetap ditampilkan.</p>':''}<p class="small">${relation}</p><table class="stack"><thead><tr><th>Tanggal</th><th>Jumlah</th><th>Aksi</th></tr></thead><tbody>${drinks.slice(-12).reverse().map((x,i)=>`<tr><td>${e(x.d)}</td><td>${x.ml} ml</td><td><button type="button" class="btn ghost" style="margin:0" data-drink-del="${drinks.length-1-i}">Hapus</button></td></tr>`).join('')||'<tr><td colspan="3">Belum ada catatan.</td></tr>'}</tbody></table>`;
 el('drinkGoal').value=goal??'';refreshHome();
}
el('drinkAdd').addEventListener('click',()=>{
 const d=el('drinkDate').value,ml=num(el('drinkMl').value,1,2000),s=el('drinkGoal').value.trim(),g=s===''?null:num(s,100,5000);
 if(!validDate(d)||ml===null||s!==''&&g===null){text('drinkMsg','Periksa tanggal, jumlah 1 sampai 2.000 ml, dan target 100 sampai 5.000 ml bila diresepkan.');return}
 if(!hasFluidRx()){text('drinkMsg','Belum disimpan. Perlu izin melalui mulut, level cairan, nama penetap, dan tanggal rencana dari tenaga kesehatan.');return}
 if(!persist('drink',[...drinks,{d,ml}],'drinkMsg'))return;drinks.push({d,ml});if(!save('drinkGoal',g)){drinks.pop();save('drink',drinks);text('drinkMsg','Penyimpanan target gagal; catatan dibatalkan.');return}goal=g;
 el('drinkMl').value='';text('drinkMsg','Catatan minum tersimpan.');renderDrinks();bridge.refreshSummary();
});
el('drinkSummary').addEventListener('click',ev=>{const b=ev.target.closest('[data-drink-del]');if(!b)return;const i=Number(b.dataset.drinkDel);if(!Number.isInteger(i)||i<0||i>=drinks.length)return;const next=drinks.filter((_,n)=>n!==i);if(persist('drink',next,'drinkMsg')){drinks=next;renderDrinks();bridge.refreshSummary()}});
function oralToday(){const c=checks[today()]||{};el('oralBefore').checked=Boolean(c.before);el('oralAfter').checked=Boolean(c.after)}
for(const [id,key] of [['oralBefore','before'],['oralAfter','after']])el(id).addEventListener('change',()=>{
 const n={...checks,[today()]:{...(checks[today()]||{}),[key]:el(id).checked}};
 if(persist('oralChecks',n,'oralMsg')){checks=n;text('oralMsg','Checklist dicatat untuk hari ini.');bridge.refreshSummary()}else oralToday();
});
function renderWeights(){
 const sorted=[...weights].sort((a,b)=>a.d.localeCompare(b.d)),last=sorted.at(-1),prev=sorted.length>1?sorted.at(-2):null;
 const diff=last&&prev&&prev.kg>0?`Selisih dari catatan sebelumnya: ${(last.kg-prev.kg).toLocaleString('id-ID',{maximumFractionDigits:1})} kg (${((last.kg-prev.kg)/prev.kg*100).toLocaleString('id-ID',{maximumFractionDigits:1})}%). Ini bukan skor risiko malnutrisi.`:'';
 el('weightSummary').innerHTML=`<p>${last?`Terakhir ditimbang ${e(last.d)}: <b>${last.kg} kg</b>. ${e(diff)}`:'Belum ada berat terukur.'}</p><p class="small">Perlihatkan tren berat kepada ahli gizi, terutama jika ada perubahan yang mengkhawatirkan.</p><table class="stack"><thead><tr><th>Tanggal</th><th>Berat</th><th>Aksi</th></tr></thead><tbody>${weights.map((x,i)=>`<tr><td>${e(x.d)}</td><td>${x.kg} kg</td><td><button type="button" style="margin:0" class="btn ghost" data-weight-del="${i}">Hapus</button></td></tr>`).join('')||'<tr><td colspan="3">Belum ada.</td></tr>'}</tbody></table>`;
}
el('weightAdd').addEventListener('click',()=>{const d=el('weightDate').value,kg=num(el('weightKg').value,15,350);if(!validDate(d)||kg===null){text('weightMsg','Isi tanggal sah dan hasil timbang langsung 15 sampai 350 kg.');return}
 const next=[...weights,{d,kg}];if(!persist('weight',next,'weightMsg'))return;weights=next;el('weightKg').value='';text('weightMsg','Hasil timbang tersimpan.');renderWeights();bridge.refreshSummary();});
el('weightSummary').addEventListener('click',ev=>{const b=ev.target.closest('[data-weight-del]');if(!b)return;const i=Number(b.dataset.weightDel);if(!Number.isInteger(i)||i<0||i>=weights.length)return;const next=weights.filter((_,j)=>j!==i);if(persist('weight',next,'weightMsg')){weights=next;renderWeights();bridge.refreshSummary()}});
function renderMenu(){
 const rx=bridge.getRx(),items=rx.menu?rx.menu.split(/\r?\n/).map(x=>x.trim()).filter(Boolean):[],approved=hasFoodRx()&&items.length>0;
 text('approvedMenuStatus',rx.oralStatus==='nil'?'Rencana tidak mengizinkan makan melalui mulut. Tidak ada menu yang dapat direncanakan.':approved?'Menu diambil dari rencana yang sudah dicatat. Periksa resep asli dan kesesuaian setiap sajian.':'Level tekstur makanan, penetap, tanggal, atau daftar menu dari tenaga kesehatan belum lengkap. Bab 3 tidak dapat menyimpan menu baru.');
 el('planFood').innerHTML='<option value="">Pilih dari rencana</option>'+items.map((x,i)=>`<option value="${i}">${e(x)}</option>`).join('');el('planFood').disabled=!approved;el('planAdd').disabled=!approved;
 const key=foodRxKey(rx);
 el('planList').innerHTML=plans.map((x,i)=>{const active=approved&&x.rxKey===key;
 return `<div class="book-task"><div><b>${e(x.d)} · ${e(x.meal)}</b><p>${e(x.food)}</p>${x.note?`<p class="small">${e(x.note)}</p>`:''}${!active?'<p class="note">Riwayat saja, tidak aktif sebagai rencana saat ini. Perlu konfirmasi ulang dengan tenaga kesehatan.</p>':'<p class="small">Berdasarkan rencana yang saat ini tercatat, tetap periksa dokumen asli sebelum menyajikan.</p>'}</div><button type="button" class="btn ghost" data-plan-del="${i}">Hapus</button></div>`}).join('')||'<p>Belum ada rencana pelaksanaan.</p>';
}
el('planAdd').addEventListener('click',()=>{const rx=bridge.getRx(),list=rx.menu?rx.menu.split(/\r?\n/).map(x=>x.trim()).filter(Boolean):[];
 const i=Number(el('planFood').value),d=el('planDate').value;
 if(!hasFoodRx()||!list.length||el('planFood').value===''||!Number.isInteger(i)||i<0||i>=list.length||!validDate(d,true)){text('planMsg','Pilih tanggal dan menu dari rencana yang telah dicatat tenaga kesehatan.');return}
 const x={d,meal:el('planMeal').value,food:list[i],note:el('planNote').value.trim().slice(0,240),rxKey:foodRxKey(rx)},next=[...plans,x];if(!persist('menuPlans',next,'planMsg'))return;plans=next;text('planMsg','Rencana pelaksanaan tersimpan. Bukan verifikasi IDDSI.');el('planNote').value='';renderMenu();bridge.refreshSummary();
});
el('planList').addEventListener('click',ev=>{const b=ev.target.closest('[data-plan-del]');if(!b)return;const i=Number(b.dataset.planDel);if(!Number.isInteger(i)||i<0||i>=plans.length)return;const next=plans.filter((_,j)=>j!==i);if(persist('menuPlans',next,'planMsg')){plans=next;renderMenu();bridge.refreshSummary()}});
function renderWarfarin(){el('warfarinYes').checked=warfarin;el('warfarinArea').hidden=!warfarin;
 el('vitkList').innerHTML='<h3>Catatan pangan</h3>'+vitk.map((x,i)=>`<div class="book-task"><span>${e(x.d)}: ${e(x.note)}</span><button type="button" class="btn ghost" data-vitk-del="${i}">Hapus</button></div>`).join('')||'<p>Belum ada catatan.</p>';
}
el('warfarinYes').addEventListener('change',()=>{const val=el('warfarinYes').checked;if(!save('warfarin',val)){el('warfarinYes').checked=warfarin;return}warfarin=val;renderWarfarin();bridge.refreshSummary()});
el('vitkAdd').addEventListener('click',()=>{const d=el('vitkDate').value,note=el('vitkNote').value.trim();if(!warfarin||!validDate(d)||!note||note.length>220){text('vitkMsg','Konfirmasi resep warfarin, tanggal, dan deskripsi pangan terlebih dahulu.');return}const next=[...vitk,{d,note}];if(!persist('vitk',next,'vitkMsg'))return;vitk=next;el('vitkNote').value='';text('vitkMsg','Pangan dicatat. Jangan mengubah dosis obat.');renderWarfarin();bridge.refreshSummary()});
el('vitkList').addEventListener('click',ev=>{const b=ev.target.closest('[data-vitk-del]');if(!b)return;const i=Number(b.dataset.vitkDel);if(!Number.isInteger(i)||i<0||i>=vitk.length)return;const next=vitk.filter((_,j)=>j!==i);if(persist('vitk',next,'vitkMsg')){vitk=next;renderWarfarin();bridge.refreshSummary()}});
const qs=['Saya punya waktu untuk beristirahat hari ini.','Ada keluarga atau orang lain yang dapat membantu bila perlu.','Saya tahu harus menghubungi siapa saat menghadapi kesulitan.','Saya merasa memiliki informasi cukup untuk menjalankan rencana makan.','Saya punya kesempatan menanyakan hal yang belum dipahami kepada tenaga kesehatan.'];
function renderCare(){el('careQuestions').innerHTML=qs.map((q,i)=>`<fieldset><legend>${i+1}. ${e(q)}</legend><label class="checklist-line"><input type="radio" name="care${i}" value="ya" ${caregiver.d===today()&&caregiver.answers?.[i]==='ya'?'checked':''}>Ya</label><label class="checklist-line"><input type="radio" name="care${i}" value="tidak" ${caregiver.d===today()&&caregiver.answers?.[i]==='tidak'?'checked':''}>Belum</label><label class="checklist-line"><input type="radio" name="care${i}" value="ragu" ${caregiver.d===today()&&caregiver.answers?.[i]==='ragu'?'checked':''}>Belum yakin</label></fieldset>`).join('')}
el('careSave').addEventListener('click',()=>{const answers=qs.map((_,i)=>document.querySelector(`input[name="care${i}"]:checked`)?.value||'');if(answers.some(x=>!x)){text('careMsg','Jawab kelima pertanyaan sebelum menyimpan.');return}const x={d:today(),answers};if(!persist('care',x,'careMsg'))return;caregiver=x;text('careMsg','Refleksi hari ini disimpan tanpa skor. Mintalah bantuan bila membutuhkan.');bridge.refreshSummary()});
function icsEscape(s){return String(s).replace(/\\/g,'\\\\').replace(/\r?\n/g,'\\n').replace(/[;,]/g,c=>'\\'+c).slice(0,500)}
function dateNext(s){const d=new Date(s+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+1);return d.toISOString().slice(0,10)}
function makeICS(v){const t=v.d.replace(/-/g,''),to=dateNext(v.d).replace(/-/g,'');
 return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//SANTAP//Kontrol//ID','CALSCALE:GREGORIAN','BEGIN:VEVENT','UID:'+t+'-'+Math.random().toString(36).slice(2)+'@santap.local','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'').replace(/Z$/, 'Z'),'DTSTART;VALUE=DATE:'+t,'DTEND;VALUE=DATE:'+to,'SUMMARY:'+icsEscape('Kontrol SANTAP - '+v.type),'DESCRIPTION:'+icsEscape('Catatan pertanyaan disimpan secara lokal di aplikasi. Jangan sertakan identitas pasien.'),'END:VEVENT','END:VCALENDAR',''].join('\r\n')}
function renderVisits(){el('visitList').innerHTML=visits.map((x,i)=>`<div class="book-task"><div><b>${e(x.d)} · ${e(x.type)}</b>${x.q?`<p class="small">Pertanyaan: ${e(x.q)}</p>`:''}</div><div><button type="button" class="btn ghost" data-visit-ics="${i}">.ics</button> <button type="button" class="btn ghost" data-visit-del="${i}">Hapus</button></div></div>`).join('')||'<p>Belum ada jadwal.</p>';refreshHome()}
el('visitAdd').addEventListener('click',()=>{const d=el('visitDate').value,q=el('visitQ').value.trim();if(!validDate(d,true)||q.length>600){text('visitMsg','Tanggal atau pertanyaan tidak valid.');return}const x={d,type:el('visitType').value,q},next=[...visits,x];if(!persist('visits',next,'visitMsg'))return;visits=next;text('visitMsg','Jadwal disimpan. Unduh .ics untuk memasukkan ke kalender.');el('visitQ').value='';renderVisits();bridge.refreshSummary()});
el('visitList').addEventListener('click',ev=>{const del=ev.target.closest('[data-visit-del]'),ics=ev.target.closest('[data-visit-ics]');if(del){const i=Number(del.dataset.visitDel);if(!Number.isInteger(i)||i<0||i>=visits.length)return;const next=visits.filter((_,j)=>j!==i);if(persist('visits',next,'visitMsg')){visits=next;renderVisits();bridge.refreshSummary()}return}
 if(ics){const i=Number(ics.dataset.visitIcs);if(!Number.isInteger(i)||i<0||i>=visits.length)return;const data=makeICS(visits[i]),url=URL.createObjectURL(new Blob([data],{type:'text/calendar;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='santap-kontrol-'+visits[i].d+'.ics';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),5000)}
});
el('classCheck').addEventListener('click',()=>{const a=[1,2,3].map(i=>document.querySelector(`input[name="q${i}"]:checked`)?.value||'');if(a.some(x=>!x)){text('classResult','Jawab ketiga pertanyaan.');return}text('classResult',a.every(x=>x==='right')?'Semua jawaban latihan sesuai materi. Materi ini bukan sertifikasi kompetensi klinis.':'Ada jawaban yang perlu dipelajari kembali. Baca ketiga pelajaran dan coba lagi.');});
window.santapV6Summary=()=>{
 const w=[...weights].sort((a,b)=>a.d.localeCompare(b.d)).at(-1),m=drinks.filter(x=>x.d===today()).reduce((s,x)=>s+x.ml,0),ck=checks[today()]||{};
 return ['','BUKU HARIAN RAWAT (dicatat pengasuh)',`  Hari ini: ${m} ml cairan tercatat; target: ${goal===null?'tidak ditetapkan':goal+' ml/hari dari tenaga kesehatan'}`,`  Perawatan mulut: sebelum makan ${ck.before?'ya':'belum dicatat'}, setelah makan ${ck.after?'ya':'belum dicatat'}`,w?`  Berat timbang langsung terakhir: ${w.kg} kg pada ${w.d}`:'  Berat timbang langsung: belum tercatat',`  Rencana menu tercatat: ${plans.length}`,`  Jadwal kontrol tercatat: ${visits.length}`,warfarin?`  Catatan pangan terkait warfarin: ${vitk.length} entri`:'  Catatan warfarin: tidak diaktifkan',caregiver.d===today()?'  Refleksi pengasuh: diisi hari ini, tanpa skor':'  Refleksi pengasuh: belum diisi hari ini','  Catatan ini tidak menunjukkan tingkat kecukupan cairan, keamanan menelan, atau diagnosis malnutrisi.'];
};
function init(){
 oralToday();renderDrinks();renderWeights();renderMenu();renderWarfarin();renderCare();renderVisits();refreshHome();bridge.refreshSummary();
 window.addEventListener('hashchange',()=>{refreshHome();renderMenu();oralToday();});
 window.addEventListener('santap:day-changed',()=>{
  const next=today(),previous=lastAutoDate;if(next===previous)return;
  for(const id of AUTO_DATE_IDS){if(el(id).value===previous)el(id).value=next}
  lastAutoDate=next;oralToday();renderDrinks();renderCare();refreshHome();bridge.refreshSummary();
 });
 window.addEventListener('santap:rx-changed',()=>{renderMenu();renderDrinks();refreshHome();});
 window.addEventListener('santap:reset',()=>{drinks=[];checks={};weights=[];vitk=[];visits=[];plans=[];caregiver={};warfarin=false;goal=null;for(const id of ['drinkMl','drinkGoal','weightKg','vitkNote','visitQ','planNote'])el(id).value='';oralToday();renderDrinks();renderWeights();renderMenu();renderWarfarin();renderCare();renderVisits();refreshHome();bridge.refreshSummary();});
}
init();
})();
