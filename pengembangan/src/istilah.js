/* ===== HASIL LAB, CATATAN HARIAN, ISTILAH YANG BISA DIKETUK (6.7.0) ===== */
let labs=store.get('labs',[]);if(!Array.isArray(labs))labs=[];
let jurnal=store.get('jurnal',[]);if(!Array.isArray(jurnal))jurnal=[];
$('lbDate2').value=today;$('lbDate2').max=today;$('jrDate').value=today;$('jrDate').max=today;
$('labAdd').addEventListener('click',()=>{const l={id:Date.now().toString(36),d:$('lbDate2').value,n:$('lbName2').value.trim().slice(0,60),v:$('lbVal2').value.trim().slice(0,20),u:$('lbUnit2').value.trim().slice(0,20),r:$('lbRef2').value.trim().slice(0,40)};
 if(!l.d||l.d>today){flash($('labMsg'),'Isi tanggal pemeriksaan (tidak boleh di masa depan).');return}
 if(!l.n||!l.v){flash($('labMsg'),'Isi nama pemeriksaan dan hasilnya.');return}
 if(/^[\d.,]+$/.test(l.v)&&!l.u){flash($('labMsg'),'Isi satuan seperti tertulis di kertas hasil, misalnya g/dL.');return}
 if(!l.r)delete l.r;if(!l.u)delete l.u;labs.push(l);store.set('labs',labs);['lbName2','lbVal2','lbUnit2','lbRef2'].forEach(id=>$(id).value='');flash($('labMsg'),'Hasil lab tersimpan.');changed()});
function renderLabs(){const L=labs.slice().sort((a,b)=>b.d.localeCompare(a.d)||a.n.localeCompare(b.n));
 $('labRows').innerHTML=L.length?L.slice(0,30).map(l=>`<tr><td>${esc(dm(l.d))}</td><td>${esc(l.n)}</td><td>${esc(l.v)} ${esc(l.u||'')}</td><td class="small">${esc(l.r||'-')}</td><td><button class="btn ghost sm" type="button" data-labdel="${esc(l.id)}" aria-label="Hapus hasil ${esc(l.n)}">Hapus</button></td></tr>`).join(''):'<tr><td colspan="5" class="small">Belum ada hasil lab.</td></tr>'}
$('labRows').addEventListener('click',e=>{const id=e.target.dataset.labdel;if(!id)return;labs=labs.filter(l=>l.id!==id);store.set('labs',labs);changed()});
$('jrAdd').addEventListener('click',()=>{const j={id:Date.now().toString(36),d:$('jrDate').value,t:$('jrText').value.trim().slice(0,500),...($('jrAsk').checked?{q:1}:{})};
 if(!j.d||j.d>today){flash($('jrMsg'),'Isi tanggal (tidak boleh di masa depan).');return}if(!j.t){flash($('jrMsg'),'Tulis catatannya dulu.');return}
 jurnal.push(j);store.set('jurnal',jurnal);$('jrText').value='';$('jrAsk').checked=false;flash($('jrMsg'),'Catatan tersimpan.');changed()});
function renderJournal(){const L=jurnal.slice().sort((a,b)=>b.d.localeCompare(a.d)||b.id.localeCompare(a.id));
 $('jrList').innerHTML=L.length?L.slice(0,30).map(j=>`<div class="hvnote"><p style="margin:0"><b>${esc(dm(j.d))}</b>${j.q?' <span class="pill warn">Pertanyaan untuk kontrol</span>':''}</p><p>${esc(j.t)}</p><button class="btn ghost sm" type="button" data-jrdel="${esc(j.id)}">Hapus</button></div>`).join(''):'<p class="small">Belum ada catatan.</p>'}
$('jrList').addEventListener('click',e=>{const id=e.target.dataset.jrdel;if(!id)return;jurnal=jurnal.filter(j=>j.id!==id);store.set('jurnal',jurnal);changed()});
function sumLabJournal(L,ds){const q=jurnal.filter(j=>j.q).sort((a,b)=>a.d.localeCompare(b.d)),jn=jurnal.filter(j=>!j.q&&ds.includes(j.d)).sort((a,b)=>a.d.localeCompare(b.d));
 if(q.length)L('Pertanyaan keluarga untuk kontrol',...q.map(j=>`  - ${j.t} (${j.d})`),'');
 if(jn.length)L('Catatan harian pengasuh 7 hari terakhir',...jn.map(j=>`  ${j.d}: ${j.t}`),'');
 const lb=labs.slice().sort((a,b)=>b.d.localeCompare(a.d)).slice(0,8);
 if(lb.length)L('Hasil laboratorium terakhir (disalin keluarga dari kertas hasil, tidak dinilai aplikasi)',...lb.map(l=>`  ${l.d} ${l.n}: ${l.v}${l.u?' '+l.u:''}${l.r?' (rujukan di kertas: '+l.r+')':''}`),'')}

/* Istilah yang bisa diketuk: diambil dari Daftar istilah di Panduan */
const TERMS=(()=>{const out=[];document.querySelectorAll('#panduan dl.glossary dt').forEach(dt=>{const dd=dt.nextElementSibling;if(dd&&dd.tagName==='DD')out.push({t:dt.textContent.trim(),d:dd.textContent.trim()})});return out.filter(x=>x.t.length>=3)})();
const termRe=TERMS.length?new RegExp('(^|[^\\p{L}\\p{N}])('+TERMS.map(x=>x.t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).sort((a,b)=>b.length-a.length).join('|')+')(?=$|[^\\p{L}\\p{N}])','iu'):null;
const termOf=w=>TERMS.find(x=>x.t===w)||TERMS.find(x=>x.t.toLowerCase()===w.toLowerCase());
function markTerms(root){if(!termRe||!root||root.dataset.terms===VER)return;root.dataset.terms=VER;const seen=new Set();
 const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>{const p=n.parentElement;if(!p||p.closest('a,button,label,input,textarea,select,option,h1,h2,h3,summary,legend,dt,dd,code,pre,.term,.noterms,table,.pill,form.quiz'))return NodeFilter.FILTER_REJECT;return termRe.test(n.nodeValue)?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_SKIP}});
 const nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);
 for(const n of nodes){const m=n.nodeValue.match(termRe);if(!m)continue;const w=m[2],key=w.toLowerCase();if(seen.has(key))continue;seen.add(key);
  const i=m.index+m[1].length,after=n.splitText(i);after.nodeValue=after.nodeValue.slice(w.length);const b=document.createElement('button');b.type='button';b.className='term';b.textContent=w;b.dataset.term=w;b.setAttribute('aria-haspopup','dialog');n.after(b)}}
const pop=document.createElement('div');pop.id='termPop';pop.className='termpop';pop.setAttribute('role','dialog');pop.setAttribute('aria-modal','false');pop.setAttribute('aria-labelledby','termPopT');pop.hidden=true;
pop.innerHTML='<div class="termbox"><p class="eyebrow" style="margin:0">Arti istilah</p><h3 id="termPopT" style="margin:4px 0 6px"></h3><p id="termPopD" style="margin:0"></p><div class="btns"><button class="btn sm" type="button" id="termClose">Tutup</button><a class="btn ghost sm" href="#panduan" id="termAll">Daftar istilah lengkap</a></div></div>';
document.body.appendChild(pop);let termFrom=null;
function closeTerm(){if(pop.hidden)return;pop.hidden=true;if(termFrom&&document.contains(termFrom))termFrom.focus();termFrom=null}
document.addEventListener('click',e=>{const b=e.target.closest('.term');if(b){const x=termOf(b.dataset.term);if(!x)return;termFrom=b;$('termPopT').textContent=x.t;$('termPopD').textContent=x.d;pop.hidden=false;$('termClose').focus();return}
 if(!pop.hidden&&!e.target.closest('.termbox'))closeTerm()});
$('termClose').addEventListener('click',closeTerm);$('termAll').addEventListener('click',()=>{pop.hidden=true;setTimeout(()=>{const g=$('pd-istilah');if(g)g.scrollIntoView()},120)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeTerm()});
function markVisible(){document.querySelectorAll('main section:not([hidden])').forEach(sec=>{if(sec.id==='panduan'){sec.querySelectorAll(':scope > *:not(dl)').forEach(el=>{if(!el.closest('.pdsearch'))markTerms(el)})}else sec.querySelectorAll('.prose,.pagehead p,.note,p.small,ol.howto,ul').forEach(markTerms)})}
window.addEventListener('hashchange',()=>{closeTerm();setTimeout(markVisible,0)});
onChange(()=>{document.querySelectorAll('#clsMods .prose').forEach(p=>{if(p.dataset.terms!==VER)markTerms(p)})});
onChange(renderLabs);onChange(renderJournal);renderLabs();renderJournal();setTimeout(markVisible,0);
