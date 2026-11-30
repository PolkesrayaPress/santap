/* ===== KUNJUNGAN, HARI INI RINGKAS, CSV SEMUA CATATAN, LEMBAR KERTAS (6.6.0) ===== */
let hv=store.get('hv',[]);if(!Array.isArray(hv))hv=[];
$('hvDate').value=today;$('hvDate').max=today;
$('hvAdd').addEventListener('click',()=>{const d=$('hvDate').value,n={id:Date.now().toString(36),d,by:$('hvBy').value.trim().slice(0,80),f:$('hvFind').value.trim().slice(0,600),e:$('hvEdu').value.trim().slice(0,600),x:$('hvNext').value.trim().slice(0,600),nd:$('hvNextD').value};
 if(!d||d>today){flash($('hvMsg'),'Isi tanggal kunjungan (tidak boleh di masa depan).');return}
 if(!n.by){flash($('hvMsg'),'Isi nama dan profesi petugas.');return}
 if(!n.f&&!n.e&&!n.x){flash($('hvMsg'),'Isi minimal satu: temuan, edukasi, atau tindak lanjut.');return}
 if(n.nd&&n.nd<d){flash($('hvMsg'),'Rencana berikutnya tidak boleh sebelum tanggal kunjungan.');return}
 if(!n.nd)delete n.nd;hv.push(n);store.set('hv',hv);['hvBy','hvFind','hvEdu','hvNext','hvNextD'].forEach(id=>$(id).value='');flash($('hvMsg'),'Catatan kunjungan tersimpan.');changed()});
function renderHv(){const L=hv.slice().sort((a,b)=>b.d.localeCompare(a.d));
 $('hvList').innerHTML=L.length?L.map(n=>`<div class="hvnote"><p style="margin:0"><b>${esc(longDate(n.d))}</b> · ${esc(n.by)}</p>${n.f?`<p><b>Temuan:</b> ${esc(n.f)}</p>`:''}${n.e?`<p><b>Edukasi:</b> ${esc(n.e)}</p>`:''}${n.x?`<p><b>Tindak lanjut:</b> ${esc(n.x)}</p>`:''}${n.nd?`<p class="small">Rencana berikutnya: ${esc(longDate(n.nd))}</p>`:''}<button class="btn ghost sm noprint" type="button" data-hvdel="${esc(n.id)}">Hapus</button></div>`).join(''):'<p class="small">Belum ada catatan kunjungan.</p>'}
let hvArm=null;$('hvList').addEventListener('click',e=>{const id=e.target.dataset.hvdel;if(!id)return;if(hvArm!==id){hvArm=id;e.target.textContent='Tekan lagi untuk menghapus';setTimeout(()=>{if(hvArm===id){hvArm=null;e.target.textContent='Hapus'}},5000);return}
 hv=hv.filter(n=>n.id!==id);store.set('hv',hv);hvArm=null;changed()});
function sumVisitNotes(L){const r=hv.slice().sort((a,b)=>b.d.localeCompare(a.d)).slice(0,3);if(!r.length)return;
 L('Catatan kunjungan tenaga kesehatan (3 terakhir)',...r.flatMap(n=>[`  ${n.d}, ${n.by}`,...(n.f?['    Temuan: '+n.f]:[]),...(n.e?['    Edukasi: '+n.e]:[]),...(n.x?['    Tindak lanjut: '+n.x]:[]),...(n.nd?['    Rencana berikutnya: '+n.nd]:[])]),'')}

/* Hari ini ringkas: sembunyikan kartu pilihan */
let th=store.get('todayHide',{});if(!th||typeof th!=='object'||Array.isArray(th))th={};
function applyTh(){document.querySelectorAll('input[name=th]').forEach(i=>{i.checked=!!th[i.value];const el=$(i.value);if(el)el.classList.toggle('thide',!!th[i.value])})}
document.querySelectorAll('input[name=th]').forEach(i=>i.addEventListener('change',()=>{if(i.checked)th[i.value]=true;else delete th[i.value];if(Object.keys(th).length)store.set('todayHide',th);else store.del('todayHide');applyTh()}));
applyTh();

/* Semua catatan dalam satu CSV (format panjang: satu baris satu kejadian) */
$('csvAll').addEventListener('click',()=>{const R=[['tanggal','jam','jenis','nilai','satuan','keterangan']];const add=(...r)=>R.push(r);
 Object.entries(drink).forEach(([d,c])=>add(d,'','minum',c,'gelas',num(rx.gelasMl)>0?'sekitar '+c*num(rx.gelasMl)+' ml':''));
 meals.forEach(m=>add(m.d,m.t,'makan',100-m.s,'% porsi dimakan',[m.c?'batuk/tersedak':'',m.w?'suara basah':'',m.n||''].filter(Boolean).join('; ')));
 Object.entries(oral).forEach(([d,o])=>ORAL.forEach(([k,n])=>{if(o[k])add(d,n,'perawatan mulut',1,'kali','')}));
 weights.forEach(w=>add(w.d,'','berat badan',w.kg,'kg',(w.src==='scale'?'timbang':'perkiraan')+(w.n?'; '+w.n:'')));
 vitals.forEach(v=>{if(v.sys!=null)add(v.d,v.t||'','tekanan darah',v.sys+'/'+v.dia,'mmHg',v.n||'');if(v.pulse!=null)add(v.d,v.t||'','nadi',v.pulse,'kali/menit','');if(v.gd!=null)add(v.d,v.t||'','gula darah',v.gd,'mg/dL',v.gk||'')});
 Object.entries(bowel).forEach(([d,o])=>{if(o.b)add(d,'','buang air besar',1,'ya','');if(o.u)add(d,'','air kencing sedikit atau pekat',1,'ya','')});
 Object.entries(meds).forEach(([d,o])=>Object.entries(o).forEach(([nm,c])=>add(d,'','obat diberikan',c,'kali',nm)));
 hv.forEach(n=>add(n.d,'','kunjungan',n.by,'',[n.f&&'Temuan: '+n.f,n.e&&'Edukasi: '+n.e,n.x&&'Tindak lanjut: '+n.x].filter(Boolean).join(' | ')));
 labs.forEach(l=>add(l.d,'','lab: '+l.n,l.v,l.u||'',l.r?'rujukan di kertas: '+l.r:''));
 jurnal.forEach(j=>add(j.d,'',j.q?'pertanyaan untuk kontrol':'catatan pengasuh','','',j.t));
 if(R.length===1){flash($('csvMsg'),'Belum ada catatan untuk diunduh.');return}
 const body=R.slice(1).sort((a,b)=>(String(a[0])+a[1]).localeCompare(String(b[0])+b[1]));
 download('santap-catatan-'+today+'.csv','﻿'+[R[0],...body].map(r=>r.map(csvCell).join(',')).join('\r\n'),'text/csv');flash($('csvMsg'),`${body.length} baris catatan diunduh.`)});

/* Lembar catatan kertas 7 hari */
function renderSheet(){const c=store.get('card',{})||{},ds=[...Array(7)].map((_,i)=>addDays(today,i)),t=target(),ob=medLines();
 const plan=isNPO()?'<b>TIDAK BOLEH makan atau minum lewat mulut.</b>':(rx.status==='none'||(!rx.lv&&!rx.cair))?'Belum ada rencana tertulis.':`Makanan level ${esc(rx.lv||'-')}${rx.lv?' ('+esc(LV[rx.lv][0])+')':''}; minuman level ${esc(rx.cair||'-')}${rx.cair?' ('+esc(CAIR[rx.cair])+')':''}${t?`; target minum ${t} gelas`:''}${rx.alg?`; pantangan: ${esc(rx.alg)}`:''}`;
 const box=n=>'<span class="sbox"></span>'.repeat(n);
 $('sheet').innerHTML=`<div class="shead"><b>SANTAP: lembar catatan harian</b> · Pasien: ${esc(c.kNama||'....................')} · ${esc(dm(ds[0]))} sampai ${esc(dm(ds[6]))}<br><span class="small">${plan}</span></div>
 <table class="stbl"><thead><tr><th>Hari</th>${isNPO()?'':'<th>Minum (centang tiap gelas)</th><th>Makan pagi</th><th>Makan siang</th><th>Makan malam</th>'}<th>Mulut P S M</th>${isNPO()?'':'<th>Batuk / tersedak</th>'}<th>BAB</th>${ob.length?'<th>Obat diberikan</th>':''}<th>Catatan</th></tr></thead>
 <tbody>${ds.map(d=>`<tr><th scope="row">${esc(DAYN[(new Date(d+'T00:00:00').getDay()+6)%7])}<br><span class="small">${esc(dm(d))}</span></th>${isNPO()?'':`<td>${box(Math.max(t||8,6))}</td>${'<td class="small">H ¼ ½ ¾ T</td>'.repeat(3)}`}<td>${box(3)}</td>${isNPO()?'':'<td>Ya / Tidak</td>'}<td>Ya / Tidak</td>${ob.length?`<td class="small">${ob.map(o=>esc(o.split(',')[0].slice(0,18))+' '+box(1)).join('<br>')}</td>`:''}<td></td></tr>`).join('')}</tbody></table>
 <p class="small">Makan: lingkari sisa di piring (H habis, ¼ sisa seperempat, ½ sisa setengah, ¾ sisa tiga perempat, T tidak dimakan). Tanda stroke mendadak (wajah mencong, lemah separuh tubuh, bicara pelo): segera ke IGD atau hubungi 119.</p>`}
$('shPrint').addEventListener('click',()=>window.print());
onChange(()=>{if(!$('lembar').hidden)renderSheet()});
window.addEventListener('hashchange',()=>{if(location.hash==='#lembar')renderSheet()});
onChange(renderHv);renderHv();renderSheet();
