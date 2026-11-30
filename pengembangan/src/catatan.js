/* ===== CATATAN TAMBAHAN (6.5.0): tekanan darah dan gula darah, buang air, obat hari ini, cari di panduan =====
   SANTAP hanya mencatat. Tidak ada penilaian tinggi atau rendah; batas mengikuti dokter. */
let vitals=store.get('vitals',[]);if(!Array.isArray(vitals))vitals=[];
let bowel=store.get('bowel',{});if(!bowel||typeof bowel!=='object'||Array.isArray(bowel))bowel={};
let meds=store.get('meds',{});if(!meds||typeof meds!=='object'||Array.isArray(meds))meds={};
$('vtDate').value=today;$('vtDate').max=today;
/* Rentang masuk akal hanya untuk menangkap salah ketik, bukan batas klinis */
const VT_RANGE={sys:[50,260,'Tekanan atas'],dia:[30,160,'Tekanan bawah'],pulse:[30,220,'Nadi'],gd:[20,700,'Gula darah']};
$('vtAdd').addEventListener('click',()=>{const d=$('vtDate').value,g=id=>{const v=$(id).value.trim();return v===''?null:num(v)};
 const v={d,t:$('vtTime').value,sys:g('vtSys'),dia:g('vtDia'),pulse:g('vtPulse'),gd:g('vtGd'),gk:$('vtGdK').value,n:$('vtNote').value.trim().slice(0,160)};
 if(!d){flash($('vtMsg'),'Isi tanggal.');return}if(d>today){flash($('vtMsg'),'Tanggal tidak boleh di masa depan.');return}
 if(v.sys==null&&v.dia==null&&v.pulse==null&&v.gd==null){flash($('vtMsg'),'Isi minimal satu angka.');return}
 if((v.sys==null)!==(v.dia==null)){flash($('vtMsg'),'Tekanan darah perlu dua angka: atas dan bawah.');return}
 for(const[k,[lo,hi,nm]]of Object.entries(VT_RANGE))if(v[k]!=null&&(!isFinite(v[k])||v[k]<lo||v[k]>hi)){flash($('vtMsg'),`${nm} ${$(k==='pulse'?'vtPulse':k==='gd'?'vtGd':k==='sys'?'vtSys':'vtDia').value} tidak masuk akal. Periksa lagi angkanya.`);return}
 if(v.sys!=null&&v.sys<=v.dia){flash($('vtMsg'),'Tekanan atas harus lebih besar dari tekanan bawah.');return}
 if(v.gd!=null&&!v.gk){flash($('vtMsg'),'Pilih jenis pemeriksaan gula darah.');return}
 Object.keys(v).forEach(k=>{if(v[k]==null||v[k]==='')delete v[k]});v.d=d;vitals.push(v);store.set('vitals',vitals);
 ['vtSys','vtDia','vtPulse','vtGd','vtNote','vtTime'].forEach(id=>$(id).value='');$('vtGdK').value='';flash($('vtMsg'),'Pengukuran tersimpan.');changed()});
function renderVitals(){vitals.sort((a,b)=>(b.d+(b.t||'')).localeCompare(a.d+(a.t||'')));
 $('vtRows').innerHTML=vitals.length?vitals.slice(0,20).map((v,i)=>`<tr><td>${esc(dm(v.d))}${v.t?' '+esc(v.t):''}</td><td>${v.sys!=null?v.sys+'/'+v.dia:'-'}</td><td>${v.pulse??'-'}</td><td>${v.gd!=null?v.gd+' <span class="small">('+esc(v.gk||'')+')</span>':'-'}${v.n?'<br><span class="small">'+esc(v.n)+'</span>':''}</td><td><button class="btn ghost sm" type="button" data-vdel="${i}" aria-label="Hapus pengukuran">Hapus</button></td></tr>`).join(''):'<tr><td colspan="5" class="small">Belum ada pengukuran.</td></tr>'}
$('vtRows').addEventListener('click',e=>{const i=e.target.dataset.vdel;if(i!==undefined){vitals.splice(+i,1);store.set('vitals',vitals);changed()}});

/* Buang air hari ini */
function toggleBowel(k){const o=bowel[today]||{};o[k]=!o[k];if(!o[k])delete o[k];if(Object.keys(o).length)bowel[today]=o;else delete bowel[today];store.set('bowel',bowel);changed()}
$('tBab').addEventListener('click',()=>toggleBowel('b'));$('tUrin').addEventListener('click',()=>toggleBowel('u'));
function renderBowel(){const o=bowel[today]||{};$('tBab').setAttribute('aria-pressed',String(!!o.b));$('tUrin').setAttribute('aria-pressed',String(!!o.u));
 $('tBab').textContent=o.b?'Sudah buang air besar (tercatat)':'Sudah buang air besar';$('tUrin').textContent=o.u?'Air kencing sedikit atau pekat (tercatat)':'Air kencing sedikit atau pekat';
 const ds=days7(),nb=ds.filter(d=>(bowel[d]||{}).b).length,nu=ds.filter(d=>(bowel[d]||{}).u).length;
 let lastB=null;for(let i=0;i<60;i++){const d=addDays(today,-i);if((bowel[d]||{}).b){lastB=i;break}}
 $('tBowelNote').innerHTML=`7 hari terakhir: buang air besar tercatat ${nb} hari${nu?`, air kencing sedikit atau pekat ${nu} hari`:''}.${lastB!=null&&lastB>0?` Terakhir buang air besar tercatat ${lastB} hari lalu.`:''}${nu?' Sampaikan ke tenaga kesehatan, terutama bila pasien memakai minuman kental.':''}`}

/* Obat hari ini: dari daftar obat di kartu darurat */
const medLines=()=>String((store.get('card',{})||{}).kObat||'').split('\n').map(x=>x.trim()).filter(Boolean).slice(0,15);
function renderMeds(){const L=medLines();$('tMeds').hidden=!L.length;if(!L.length)return;const m=meds[today]||{};
 $('tMedList').innerHTML=L.map((o,i)=>{const c=m[o]||0;return `<div class="medrow"><span><b>${esc(o)}</b><br><span class="small">${c?'Diberikan '+c+' kali hari ini':'Belum dicatat hari ini'}</span></span><span class="btns" style="margin:0"><button class="btn sm" type="button" data-med="${i}" aria-label="Catat ${esc(o)} diberikan">+ Diberikan</button>${c?`<button class="btn ghost sm" type="button" data-medun="${i}" aria-label="Batalkan satu catatan ${esc(o)}">Batal</button>`:''}</span></div>`}).join('')}
$('tMedList').addEventListener('click',e=>{const L=medLines(),i=e.target.dataset.med??e.target.dataset.medun;if(i===undefined||!L[+i])return;const o=L[+i],m=meds[today]||{};
 m[o]=Math.max(0,Math.min(12,(m[o]||0)+(e.target.dataset.med!==undefined?1:-1)));if(!m[o])delete m[o];if(Object.keys(m).length)meds[today]=m;else delete meds[today];store.set('meds',meds);changed()});
$('kForm').addEventListener('input',()=>renderMeds());

/* Tambahan ringkasan dan tren */
function sumExtra(L,ds){const vs=vitals.filter(v=>ds.includes(v.d)).sort((a,b)=>(a.d+(a.t||'')).localeCompare(b.d+(b.t||'')));
 L('Tekanan darah dan gula darah 7 hari terakhir (dicatat keluarga, tidak dinilai aplikasi)',...(vs.length?vs.map(v=>`  ${v.d}${v.t?' '+v.t:''}: ${[v.sys!=null?'TD '+v.sys+'/'+v.dia+' mmHg':'',v.pulse!=null?'nadi '+v.pulse:'',v.gd!=null?'gula '+v.gd+' mg/dL ('+v.gk+')':'',v.n||''].filter(Boolean).join('; ')}`):['  Belum ada']),'');
 const nb=ds.filter(d=>(bowel[d]||{}).b).length,nu=ds.filter(d=>(bowel[d]||{}).u).length;
 L('Buang air 7 hari terakhir',`  Buang air besar tercatat ${nb} hari; air kencing sedikit atau pekat ${nu} hari`,'');
 const ML=medLines();if(ML.length)L('Obat dari kartu darurat, 7 hari terakhir (hari yang tercatat diberikan)',...ML.map(o=>`  ${o}: ${ds.filter(d=>(meds[d]||{})[o]).length} dari 7 hari`),'')}
function vitalChart(days,title,series,unit){const W=480,H=210,pl=50,pr=10,pt=22,pb=34,all=series.flatMap(s=>s.pts.map(p=>p.v));
 if(!all.length)return `<figure class="tr"><figcaption><b>${title}</b></figcaption><p class="small">Belum ada catatan dalam rentang ini.</p></figure>`;
 const lo=Math.floor(Math.min(...all)/10)*10-10,hi=Math.ceil(Math.max(...all)/10)*10+10,i0=new Date(days[0]).getTime(),sp=Math.max(new Date(days[days.length-1]).getTime()-i0,1);
 const x=d=>pl+(W-pl-pr)*((new Date(d).getTime()-i0)/sp),y=v=>pt+(H-pt-pb)*(1-(v-lo)/(hi-lo));
 let g=[lo,Math.round((lo+hi)/2),hi].map(v=>`<line x1="${pl}" x2="${W-pr}" y1="${y(v)}" y2="${y(v)}" class="tr-grid"/><text x="${pl-6}" y="${y(v)+6}" class="tr-ax" text-anchor="end">${v}</text>`).join('');
 series.forEach((s,si)=>{const pts=s.pts;if(pts.length>1)g+=`<polyline class="tr-line${si?' tr-l2':''}" points="${pts.map(p=>x(p.d)+','+y(p.v)).join(' ')}"/>`;g+=pts.map(p=>`<circle cx="${x(p.d)}" cy="${y(p.v)}" r="6" class="tr-dot${si?' tr-l2':''}"><title>${dm(p.d)}: ${p.v} ${unit} (${s.nm})</title></circle>`).join('')});
 g+=`<text x="${pl}" y="${H-6}" class="tr-ax">${dm(days[0])}</text><text x="${W-pr}" y="${H-6}" class="tr-ax" text-anchor="end">${dm(days[days.length-1])}</text>`;
 const leg=series.length>1?' <span class="small">'+series.map((s,i)=>`<span class="lg${i?' l2':''}"></span>${s.nm}`).join(' ')+'</span>':'';
 const rows=[...new Set(series.flatMap(s=>s.pts.map(p=>p.d+'|'+(p.t||''))))].sort().map(k=>{const[d,t]=k.split('|');return `<tr><td>${dm(d)}${t?' '+t:''}</td>${series.map(s=>{const p=s.pts.find(q=>q.d===d&&(q.t||'')===t);return `<td class="n">${p?p.v:'-'}</td>`}).join('')}</tr>`}).join('');
 return `<figure class="tr"><figcaption><b>${title}</b>${leg} <span class="small">tidak dinilai aplikasi</span></figcaption><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(title)}">${g}</svg><details class="noprint"><summary>Lihat angka</summary><table><thead><tr><th>Waktu</th>${series.map(s=>`<th class="n">${esc(s.nm)}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></details></figure>`}
function trendExtra(days,n){const vs=vitals.filter(v=>v.d>=days[0]).sort((a,b)=>(a.d+(a.t||'')).localeCompare(b.d+(b.t||'')));const out=[];
 const bp=vs.filter(v=>v.sys!=null);if(bp.length||vs.length)out.push(vitalChart(days,'Tekanan darah (mmHg)',[{nm:'atas',pts:bp.map(v=>({d:v.d,t:v.t,v:v.sys}))},{nm:'bawah',pts:bp.map(v=>({d:v.d,t:v.t,v:v.dia}))}],'mmHg'));
 const gd=vs.filter(v=>v.gd!=null);if(gd.length)out.push(vitalChart(days,'Gula darah (mg/dL)',[{nm:'gula',pts:gd.map(v=>({d:v.d,t:v.t,v:v.gd}))}],'mg/dL'));
 const bb=days.map(d=>bowel[d]?(bowel[d].b?1:0):null);if(bb.some(v=>v!=null))out.push(barChart('Buang air besar',days,bb,{unit:'hari',max:1,sub:'batang penuh: tercatat buang air besar'}));
 return out}

/* Cari di panduan */
(function(){const pd=$('panduan');if(!pd)return;const heads=[...pd.querySelectorAll('h2[id^="pd-"]')].filter(h=>h.id!=='pd-isi');
 const groups=heads.map(h=>{const els=[h];let n=h.nextElementSibling;while(n&&!(n.tagName==='H2'&&n.id.startsWith('pd-'))&&!n.matches('.babfoot')){els.push(n);n=n.nextElementSibling}return els});
 const box=document.createElement('div');box.className='card noprint pdsearch';box.innerHTML='<label for="pdQ">Cari di panduan</label><input id="pdQ" type="search" placeholder="Contoh: kartu darurat, IDDSI, cadangan" autocomplete="off"><p class="small" id="pdQMsg" role="status"></p>';
 const isi=$('pd-isi');(isi||pd.querySelector('.pagehead')).before(box);
 $('pdQ').addEventListener('input',()=>{const q=norm($('pdQ').value).trim();let hit=0;
  groups.forEach(g=>{const m=!q||q.split(/\s+/).every(w=>norm(g.map(e=>e.textContent).join(' ')).includes(w));g.forEach(e=>e.classList.toggle('pdhide',!m));if(m)hit++});
  if(isi){isi.classList.toggle('pdhide',!!q);if(isi.nextElementSibling)isi.nextElementSibling.classList.toggle('pdhide',!!q)}
  $('pdQMsg').textContent=q?(hit?`${hit} bagian cocok.`:'Tidak ada bagian yang cocok. Coba kata lain.'):''})})();

onChange(renderVitals);onChange(renderBowel);onChange(renderMeds);renderVitals();renderBowel();renderMeds();
