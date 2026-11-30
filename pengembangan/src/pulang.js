/* ===== PERSIAPAN PULANG, MINGGU INI, CARI DI SANTAP (6.8.0) ===== */
let pulang=store.get('pulang',{});if(!pulang||typeof pulang!=='object'||Array.isArray(pulang))pulang={};
const plBoxes=()=>[...document.querySelectorAll('input[name=pl]')];
function renderPulang(){const B=plBoxes(),n=B.filter(b=>pulang[b.value]).length;B.forEach(b=>b.checked=!!pulang[b.value]);$('plProg').textContent=`${n} dari ${B.length} sudah siap`}
plBoxes().forEach(b=>b.addEventListener('change',()=>{if(b.checked)pulang[b.value]=true;else delete pulang[b.value];if(Object.keys(pulang).length)store.set('pulang',pulang);else store.del('pulang');changed()}));
$('plPrint').addEventListener('click',()=>window.print());
let plArm=false;$('plReset').addEventListener('click',()=>{if(!plArm){plArm=true;$('plReset').textContent='Tekan sekali lagi untuk mengosongkan';setTimeout(()=>{plArm=false;$('plReset').textContent='Kosongkan centang'},5000);return}
 pulang={};store.del('pulang');plArm=false;$('plReset').textContent='Kosongkan centang';changed()});
function sumPulang(L){const B=plBoxes();if(!Object.keys(pulang).length)return;const left=B.filter(b=>!pulang[b.value]);
 L(`Persiapan pulang: ${B.length-left.length} dari ${B.length} sudah siap`,...(left.length?['  Belum jelas, perlu ditanyakan:',...left.map(b=>'  - '+b.closest('label').querySelector('span').childNodes[0].textContent.trim())]:[]),'')}

/* Kartu Minggu ini di Hari ini */
function renderWeek(){const ds=days7(),t=target(),dd=ds.filter(d=>drink[d]!=null),m=meals.filter(x=>ds.includes(x.d)),oc=ds.filter(d=>oral[d]&&ORAL.every(([k])=>oral[d][k])).length,cw=m.filter(x=>x.c||x.w).length;
 const rows=[];
 if(!isNPO()){rows.push(dd.length?`Minum rata-rata <b>${fmt0(dd.reduce((s,d)=>s+drink[d],0)/dd.length)} gelas</b> per hari tercatat${t?`, target tercapai ${ds.filter(d=>(drink[d]||0)>=t).length} dari 7 hari`:''}.`:'Minum belum tercatat minggu ini.');
  rows.push(m.length?`Porsi dimakan rata-rata <b>${Math.round(m.reduce((s,x)=>s+100-x.s,0)/m.length)}%</b> dari ${m.length} kali makan.`:'Makan belum tercatat minggu ini.');
  if(cw)rows.push(`<span class="err" style="font-weight:700">Batuk, tersedak, atau suara basah ${cw} kali.</span> Sampaikan ke tenaga kesehatan.`)}
 rows.push(`Perawatan mulut lengkap 3 kali: <b>${oc} dari 7 hari</b>.`);
 $('tWeek').innerHTML=`<h3>Minggu ini</h3><ul class="wk">${rows.map(r=>`<li>${r}</li>`).join('')}</ul><a class="lbtn" href="#kontrol"><svg aria-hidden="true"><use href="#i-grafik"/></svg>Lihat tren</a>`}

/* Cari di SANTAP: bab, lampiran, materi kelas, dan istilah */
let gIdx=null;
const tx=n=>n.nodeType===3?n.nodeValue:n.nodeType===1&&!/^(SCRIPT|SVG|STYLE|BUTTON|SELECT)$/i.test(n.tagName)?[...n.childNodes].map(tx).join(' '):'';
function buildIndex(){const idx=[];let n=0;
 document.querySelectorAll('main section[data-title]').forEach(sec=>{if(['mulai'].includes(sec.id))return;const st=sec.dataset.title;
  const heads=[...sec.querySelectorAll('h1,h2,h3')].filter(h=>!h.closest('#clsMods,.gsearch,#trend,#lbOut,#sheet,#kView'));
  heads.forEach(h=>{let txt='',el=h.nextElementSibling,k=0;while(el&&!/^H[123]$/.test(el.tagName)&&k<6){if(!el.matches('script,svg'))txt+=' '+tx(el);el=el.nextElementSibling;k++}
   if(!h.id)h.id='gs-'+(++n);idx.push({sec:sec.id,st,h:h.textContent.trim(),id:h.id,t:txt.replace(/\s+/g,' ').replace(/\s+([.,;:)])/g,'$1').trim()})})});
 MODS.forEach(m=>{const d=document.createElement('div');d.innerHTML=m.b;idx.push({sec:'kelas',st:'Kelas pengasuh',h:m.t,mod:m.id,t:tx(d).replace(/\s+/g,' ').replace(/\s+([.,;:)])/g,'$1').trim()})});
 if(typeof TERMS!=='undefined')TERMS.forEach(x=>idx.push({sec:'panduan',st:'Daftar istilah',h:x.t,id:'pd-istilah',t:x.d}));
 return idx}
function snippet(t,w){const nt=norm(t),i=nt.indexOf(norm(w).trim());if(i<0)return t.slice(0,140)+(t.length>140?'...':'');let a=Math.max(0,i-50);if(a){const sp=t.indexOf(' ',a);if(sp>-1&&sp<i)a=sp+1}return (a?'...':'')+t.slice(a,a+160)+(t.length>a+160?'...':'')}
$('gQ').addEventListener('input',()=>{const q=norm($('gQ').value).trim(),words=q.split(/\s+/).filter(w=>w.length>=2);
 if(!words.length){$('gRes').innerHTML='';$('gMsg').textContent='';return}
 if(!gIdx)gIdx=buildIndex();
 const hits=gIdx.map(x=>{const H=norm(x.h),T=norm(x.t);if(!words.every(w=>H.includes(w)||T.includes(w)))return null;return{x,s:words.filter(w=>H.includes(w)).length*3+(x.mod?0:1)}}).filter(Boolean).sort((a,b)=>b.s-a.s).slice(0,12);
 $('gMsg').textContent=hits.length?`${hits.length} hasil${hits.length===12?' teratas':''}.`:'Tidak ada hasil. Coba kata lain, misalnya "minum" atau "label".';
 $('gRes').innerHTML=hits.map(({x})=>`<li><a href="#${esc(x.sec)}" data-gid="${esc(x.id||'')}" data-gmod="${esc(x.mod||'')}"><b>${esc(x.h)}</b></a><br><span class="small">${esc(x.st)}: ${esc(snippet(x.t||x.h,words[0]))}</span></li>`).join('')});
$('gRes').addEventListener('click',e=>{const a=e.target.closest('a[data-gid]');if(!a)return;e.preventDefault();const id=a.dataset.gid,mod=a.dataset.gmod;location.hash=a.getAttribute('href').slice(1);
 setTimeout(()=>{if(mod){const d=document.querySelector(`#clsMods details[data-mod="${mod}"]`);if(d){d.open=true;d.scrollIntoView({block:'start'})}}else if(id){const el=$(id);if(el){el.scrollIntoView({block:'start'});el.setAttribute('tabindex','-1');el.focus({preventScroll:true})}}},120)});

onChange(renderPulang);onChange(renderWeek);renderPulang();renderWeek();
