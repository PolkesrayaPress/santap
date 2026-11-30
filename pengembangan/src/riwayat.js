/* ===== RIWAYAT RENCANA DAN PENGINGAT CADANGAN (6.9.0) ===== */
const RXF=['oral','status','lv','cair','by','date','naLim','alg','minTarget','gelasMl','warfarin'];
let rxHist=store.get('rxHist',[]);if(!Array.isArray(rxHist))rxHist=[];
const snapRx=()=>{const o={};RXF.forEach(k=>o[k]=rx[k]??'');return o};
const sameRx=(a,b)=>RXF.every(k=>String(a[k]??'')===String(b[k]??''));
if(!rxHist.length&&rx.status&&rx.status!=='none'){rxHist.push({at:rx.date||today,seed:1,...snapRx()});store.set('rxHist',rxHist)}
$('saveLv').addEventListener('click',()=>{const s=snapRx(),last=rxHist[rxHist.length-1];if(last&&sameRx(last,s))return;if(!last&&s.status==='none')return;
 rxHist.push({at:today,...s});if(rxHist.length>40)rxHist=rxHist.slice(-40);store.set('rxHist',rxHist);renderRxHist()});
const rxFood=h=>h.oral==='npo'?'Tidak lewat mulut':h.lv?`Level ${h.lv}`:'-';
const rxDrink=h=>h.oral==='npo'?'-':h.cair?`Level ${h.cair}`:'-';
function renderRxHist(){$('rxHistBox').hidden=!rxHist.length;if(!rxHist.length)return;$('rxHistSum').textContent=`Riwayat rencana (${rxHist.length} versi)`;
 $('rxHistRows').innerHTML=rxHist.slice().reverse().map((h,i)=>`<tr${i===0?' class="cur"':''}><td>${esc(dm(h.at))}${i===0?' <span class="pill">sekarang</span>':''}</td><td>${esc(h.by||'-')}${h.date?'<br><span class="small">'+esc(dm(h.date))+'</span>':''}</td><td>${esc(rxFood(h))}${h.status==='confirm'?' <span class="pill warn">perlu konfirmasi</span>':''}</td><td>${esc(rxDrink(h))}</td><td>${h.naLim?esc(h.naLim)+' mg':'-'}</td><td>${h.minTarget?esc(h.minTarget)+' gelas':'-'}</td></tr>`).join('')}
function sumRxHist(L){const since=addDays(today,-30),ch=rxHist.filter((h,i)=>i>0&&h.at>=since);if(!ch.length)return;
 L('Perubahan rencana 30 hari terakhir',...ch.map(h=>{const i=rxHist.indexOf(h),p=rxHist[i-1],d=[];
  if(rxFood(p)!==rxFood(h))d.push(`makanan ${rxFood(p)} menjadi ${rxFood(h)}`);if(rxDrink(p)!==rxDrink(h))d.push(`minuman ${rxDrink(p)} menjadi ${rxDrink(h)}`);
  if(String(p.naLim)!==String(h.naLim))d.push(`batas natrium ${p.naLim||'-'} menjadi ${h.naLim||'-'} mg`);if(String(p.minTarget)!==String(h.minTarget))d.push(`target minum ${p.minTarget||'-'} menjadi ${h.minTarget||'-'} gelas`);
  if(String(p.alg)!==String(h.alg))d.push('pantangan diubah');if(String(p.warfarin)!==String(h.warfarin))d.push('status warfarin diubah');
  return `  ${h.at}: ${d.length?d.join('; '):'isi lain diperbarui'}${h.by?' (oleh '+h.by+')':''}`}),'')}

/* Pengingat cadangan mingguan di Hari ini */
const markBak=()=>{store.set('lastBak',today);renderBak()};
$('expBtn').addEventListener('click',markBak);$('expShare').addEventListener('click',markBak);
function renderBak(){const lb=store.get('lastBak',''),sz=store.get('bakSnooze',''),has=typeof hasReal==='function'&&hasReal()&&!store.get('demo',false);
 const age=lb?Math.round((new Date(today)-new Date(lb))/864e5):null;const show=has&&(age===null||age>=7)&&sz!==today;$('tBak').hidden=!show;if(!show)return;
 $('tBak').innerHTML=`<h3>Buat cadangan</h3><p class="small" style="margin:4px 0 8px">${age===null?'Catatan di perangkat ini belum pernah dicadangkan.':`Cadangan terakhir ${age} hari lalu.`} Bila HP rusak atau data peramban terhapus, catatan hilang.</p><div class="btns" style="margin:0"><a class="btn sm" href="#data">Buat cadangan</a><button class="btn ghost sm" type="button" id="bakLater">Ingatkan besok</button></div>`;
 $('bakLater').addEventListener('click',()=>{store.set('bakSnooze',today);renderBak()})}
onChange(renderRxHist);onChange(renderBak);renderRxHist();renderBak();
