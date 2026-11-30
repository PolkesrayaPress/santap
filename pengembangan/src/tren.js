/* ===== TREN CATATAN (6.3.0) dan BERBAGI =====
   Grafik sederhana untuk dibahas bersama tenaga kesehatan. Data diambil dari catatan yang sudah ada,
   tidak ada angka yang ditebak. Hari tanpa catatan ditampilkan kosong, bukan nol. */
function rangeDays(n){return[...Array(n)].map((_,i)=>addDays(today,i-n+1))}
function barChart(title,days,vals,opt){const W=480,H=210,pl=46,pr=8,pt=22,pb=34,bw=(W-pl-pr)/days.length;
 const max=Math.ceil(Math.max(opt.max||0,...vals.filter(v=>v!=null),opt.target||0,1)),y=v=>pt+(H-pt-pb)*(1-v/max);
 const ticks=(opt.unit==='%'?[0,50,100]:[0,Math.ceil(max/2),Math.ceil(max)]).filter((v,i,a)=>a.indexOf(v)===i);
 let g=ticks.map(v=>`<line x1="${pl}" x2="${W-pr}" y1="${y(v)}" y2="${y(v)}" class="tr-grid"/><text x="${pl-6}" y="${y(v)+4}" class="tr-ax" text-anchor="end">${fmt0(v)}</text>`).join('');
 g+=vals.map((v,i)=>v==null?`<rect x="${pl+i*bw+bw*.18}" y="${H-pb-2}" width="${bw*.64}" height="2" class="tr-none"/>`:`<rect x="${pl+i*bw+bw*.18}" y="${y(v)}" width="${bw*.64}" height="${Math.max(H-pb-y(v),v>0?2:0)}" class="${opt.cls||'tr-bar'}${opt.good&&v<opt.good?' tr-low':''}"><title>${dm(days[i])}: ${v==null?'tidak ada catatan':fmt0(v)+' '+opt.unit}</title></rect>`).join('');
 if(opt.target)g+=`<line x1="${pl}" x2="${W-pr}" y1="${y(opt.target)}" y2="${y(opt.target)}" class="tr-target"/><text x="${W-pr}" y="${y(opt.target)-5}" class="tr-ax" text-anchor="end">target ${opt.target}</text>`;
 const step=days.length>14?7:3;g+=days.map((d,i)=>i%step===(days.length-1)%step?`<text x="${pl+i*bw+bw/2}" y="${H-6}" class="tr-ax" text-anchor="middle">${d.slice(8)}/${d.slice(5,7)}</text>`:'').join('');
 const rows=days.map((d,i)=>`<tr><td>${dm(d)}</td><td class="n">${vals[i]==null?'-':fmt0(vals[i])}</td></tr>`).join('');
 return `<figure class="tr"><figcaption><b>${title}</b>${opt.sub?` <span class="small">${opt.sub}</span>`:''}</figcaption><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(title)}">${g}</svg><details class="noprint"><summary>Lihat angka</summary><table><thead><tr><th>Tanggal</th><th class="n">${esc(opt.unit)}</th></tr></thead><tbody>${rows}</tbody></table></details></figure>`}
const fmt0=v=>(Math.round(v*10)/10).toLocaleString('id-ID');
function lineChart(title,pts,unit){if(pts.length<2)return `<figure class="tr"><figcaption><b>${title}</b></figcaption><p class="small">${pts.length?'Baru satu catatan timbang. Grafik tampil setelah ada dua catatan atau lebih.':'Belum ada catatan timbang.'}</p></figure>`;
 const W=480,H=210,pl=56,pr=14,pt=22,pb=34,t0=new Date(pts[0].d).getTime(),t1=new Date(pts[pts.length-1].d).getTime(),span=Math.max(t1-t0,1);
 const vs=pts.map(p=>p.kg),lo=Math.floor(Math.min(...vs)-1),hi=Math.ceil(Math.max(...vs)+1),x=d=>pl+(W-pl-pr)*((new Date(d).getTime()-t0)/span),y=v=>pt+(H-pt-pb)*(1-(v-lo)/(hi-lo));
 let g=[lo,(lo+hi)/2,hi].map(v=>`<line x1="${pl}" x2="${W-pr}" y1="${y(v)}" y2="${y(v)}" class="tr-grid"/><text x="${pl-6}" y="${y(v)+4}" class="tr-ax" text-anchor="end">${fmt0(v)}</text>`).join('');
 g+=`<polyline class="tr-line" points="${pts.map(p=>x(p.d)+','+y(p.kg)).join(' ')}"/>`+pts.map(p=>`<circle cx="${x(p.d)}" cy="${y(p.kg)}" r="7" class="tr-dot"><title>${dm(p.d)}: ${fmt0(p.kg)} ${unit}</title></circle>`).join('');
 g+=`<text x="${pl}" y="${H-6}" class="tr-ax">${dm(pts[0].d)}</text><text x="${W-pr}" y="${H-6}" class="tr-ax" text-anchor="end">${dm(pts[pts.length-1].d)}</text>`;
 return `<figure class="tr"><figcaption><b>${title}</b> <span class="small">hasil timbang saja, bukan perkiraan</span></figcaption><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(title)}">${g}</svg><details class="noprint"><summary>Lihat angka</summary><table><tbody>${pts.map(p=>`<tr><td>${dm(p.d)}</td><td class="n">${fmt0(p.kg)} ${unit}</td></tr>`).join('')}</tbody></table></details></figure>`}
function renderTrend(){const n=+(document.querySelector('input[name=trRange]:checked')||{value:14}).value,days=rangeDays(n),t=target(),out=[];
 if(!isNPO()){const dv=days.map(d=>drink[d]!=null?drink[d]:null),hit=t?dv.filter(v=>v!=null&&v>=t).length:null;
  out.push(barChart('Minum per hari',days,dv,{unit:'gelas',target:t,good:t,sub:t?`${hit} dari ${n} hari mencapai target. Batang pucat: di bawah target.`:'target minum belum diisi di Bab 2'}));
  const md=days.map(d=>{const m=meals.filter(x=>x.d===d);return m.length?Math.round(m.reduce((s,x)=>s+100-x.s,0)/m.length):null});
  out.push(barChart('Porsi dimakan, rata-rata per hari',days,md,{unit:'%',max:100,sub:'100% berarti habis'}));
  const cw=days.map(d=>{const m=meals.filter(x=>x.d===d);return m.length?m.filter(x=>x.c||x.w).length:null}),tot=cw.reduce((s,v)=>s+(v||0),0);
  out.push(barChart('Batuk, tersedak, atau suara basah saat makan',days,cw,{unit:'kali',cls:'tr-bar tr-bad',sub:tot?`${tot} kali dalam ${n} hari. Sampaikan ke tenaga kesehatan.`:'tidak ada yang dicatat'}))}
 const ov=days.map(d=>oral[d]?ORAL.filter(([k])=>oral[d][k]).length:null);out.push(barChart('Perawatan mulut per hari',days,ov,{unit:'kali',max:3,good:3,sub:'pagi, siang, dan malam. Batang pucat: kurang dari 3 kali.'}));
 try{if(typeof trendExtra==='function')out.push(...trendExtra(days,n))}catch(e){}
 const since=addDays(today,-89);out.push(lineChart('Berat badan 90 hari terakhir',weights.filter(w=>w.src==='scale'&&w.d>=since).sort((a,b)=>a.d.localeCompare(b.d)),'kg'));
 $('trend').innerHTML=out.join('')}
document.querySelectorAll('input[name=trRange]').forEach(i=>i.addEventListener('change',renderTrend));
onChange(()=>{if(!$('kontrol').hidden)renderTrend()});

/* Berbagi ringkasan dan cadangan */
if(navigator.share)$('sumShare').hidden=false;
$('sumShare').addEventListener('click',()=>navigator.share({title:'Ringkasan SANTAP',text:summary()}).catch(()=>{}));
function backupFile(){const data={};Object.keys(SHAPE).forEach(k=>{const v=store.get(k,undefined);if(v!==undefined)data[k]=v});return new File([JSON.stringify({app:'SANTAP',versi:VER,dibuat:new Date().toISOString(),data},null,1)],'santap-cadangan-'+today+'.json',{type:'application/json'})}
try{if(navigator.canShare&&navigator.canShare({files:[backupFile()]})){$('expShare').hidden=false;$('expShareTip').hidden=false}}catch(e){}
$('expShare').addEventListener('click',()=>navigator.share({title:'Cadangan SANTAP',files:[backupFile()]}).then(()=>flash($('expMsg'),'Cadangan dikirim.')).catch(()=>{}));
