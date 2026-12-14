/* SANTAP v6.0-beta5.2: laporan kontrol lokal. Tidak menentukan keputusan klinis. */
(()=>{'use strict';
const $=id=>document.getElementById(id);
const DAYS=[7,14,30];
const dateOK=s=>{
 if(typeof s!=='string'||!/^(?:19|20|21)\d\d-\d\d-\d\d$/.test(s))return false;
 const d=new Date(s+'T00:00:00Z');return !Number.isNaN(d.valueOf())&&d.toISOString().slice(0,10)===s;
};
const localToday=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
const dateFrom=(end,days)=>{const d=new Date(end+'T00:00:00Z');d.setUTCDate(d.getUTCDate()-days+1);return d.toISOString().slice(0,10)};
const nfmt=n=>n.toLocaleString('id-ID',{maximumFractionDigits:1});
function load(storage,key,type){
 const raw=storage.getItem('pulih_'+key);if(raw===null)return type==='array'?[]:{};
 if(raw.length>1200000)throw Error('Catatan terlalu besar untuk dibuat laporan.');
 let parsed;try{parsed=JSON.parse(raw)}catch{throw Error('Catatan '+key+' tidak terbaca. Data tidak diubah. Periksa atau pulihkan cadangan.');}
 if(type==='array'?!Array.isArray(parsed):!parsed||typeof parsed!=='object'||Array.isArray(parsed))throw Error('Struktur catatan '+key+' tidak sesuai. Data tidak diubah.');
 return parsed;
}
function validList(storage,key,validator){
 const a=load(storage,key,'array');if(a.length>5000||a.some(x=>!x||!dateOK(x.d)||!validator(x)))throw Error('Catatan '+key+' memuat data tidak sah. Laporan belum dibuat.');return a;
}
function generate(storage,period,end=localToday()){
 if(!DAYS.includes(period)||!dateOK(end))throw Error('Periode laporan atau tanggal tidak valid.');
 const start=dateFrom(end,period),inRange=x=>x.d>=start&&x.d<=end;
 const meals=validList(storage,'meals',x=>typeof x.t==='string'&&typeof x.s==='number'&&Number.isFinite(x.s)&&x.s>=0&&x.s<=100&&typeof(x.n??'')==='string').filter(inRange);
 const drinks=validList(storage,'drink',x=>typeof x.ml==='number'&&Number.isFinite(x.ml)&&x.ml>=1&&x.ml<=2000).filter(inRange);
 const weights=validList(storage,'weight',x=>typeof x.kg==='number'&&Number.isFinite(x.kg)&&x.kg>=15&&x.kg<=350).filter(inRange).sort((a,b)=>a.d.localeCompare(b.d));
 const allObservations=validList(storage,'swallowObservations',x=>Object.keys(x).sort().join('|')==='d|event|moment|note|reported'&&x.d>='1900-01-01'&&x.d<=localToday()&&['sebelum','saat','sesudah'].includes(x.moment)&&['batuk','tersedak','suara','sulit','menolak','lainnya'].includes(x.event)&&typeof x.note==='string'&&x.note.length<=280&&typeof x.reported==='boolean');
 if(allObservations.length>500)throw Error('Terlalu banyak catatan pengamatan.');
 const observations=allObservations.filter(inRange);
 const checks=load(storage,'oralChecks','object'),rx=load(storage,'rx','object');
 if(Object.keys(checks).length>1500||Object.entries(checks).some(([d,v])=>!dateOK(d)||!v||typeof v!=='object'||Array.isArray(v)||!['boolean','undefined'].includes(typeof v.before)||!['boolean','undefined'].includes(typeof v.after)))throw Error('Checklist perawatan mulut tidak sesuai. Laporan belum dibuat.');
 const inCheck=Object.entries(checks).filter(([d])=>d>=start&&d<=end);
 const before=inCheck.filter(([,v])=>v.before===true).length,after=inCheck.filter(([,v])=>v.after===true).length;
 const food=meals.length?`${nfmt(meals.reduce((sum,m)=>sum+(100-m.s),0)/meals.length)}% perkiraan porsi dimakan dari ${meals.length} catatan makan`:'Tidak ada catatan makan pada periode ini (bukan berarti tidak makan).';
 const totalDrink=drinks.reduce((sum,d)=>sum+d.ml,0),daysDrink=new Set(drinks.map(d=>d.d)).size;
 const drink=drinks.length?`${nfmt(totalDrink)} ml dari ${drinks.length} catatan, pada ${daysDrink} hari`:'Tidak ada catatan minum pada periode ini (bukan berarti tidak minum).';
 const weighed=weights.length?weights.slice(-8).map(w=>`  ${w.d}: ${nfmt(w.kg)} kg (timbangan langsung)`).join('\n'):'  Belum ada hasil timbang langsung yang tercatat dalam periode ini.';
 const notes=meals.filter(m=>typeof m.n==='string'&&m.n.trim()).sort((a,b)=>b.d.localeCompare(a.d)).slice(0,10).map(m=>`  ${m.d} ${m.t.slice(0,45)}: ${m.n.trim().slice(0,300)}`);
 // Rincian hanya tanggal dengan entri nyata. Tidak menciptakan nilai nol pada hari yang tidak dicatat.
 const days=[...new Set([...meals.map(x=>x.d),...drinks.map(x=>x.d),...weights.map(x=>x.d),...inCheck.map(([d])=>d),...observations.map(x=>x.d)])].sort().reverse();
 const daily=days.map(d=>{
  const items=[];
  const m=meals.filter(x=>x.d===d);if(m.length){const eaten=m.reduce((a,x)=>a+100-x.s,0)/m.length;items.push(`${m.length} catatan makan (rata-rata porsi dimakan ${nfmt(eaten)}%)`)}
  const v=drinks.filter(x=>x.d===d);if(v.length)items.push(`${nfmt(v.reduce((a,x)=>a+x.ml,0))} ml dari ${v.length} entri minum tercatat`);
  const w=weights.filter(x=>x.d===d);if(w.length)items.push(`berat ditimbang ${w.map(x=>nfmt(x.kg)+' kg').join(', ')}`);
  const events=observations.filter(x=>x.d===d);if(events.length)items.push(`${events.length} pengamatan makan/menelan dicatat (lihat bagian pengamatan)`);
  const c=checks[d];if(c&&typeof c==='object'){const care=[];if(c.before===true)care.push('sebelum');if(c.after===true)care.push('sesudah');items.push(`perawatan mulut: ${care.length?care.join(' dan '):'checklist belum dicentang'}`)}
  return `  ${d} | ${items.join('; ')}`;
 });
 const status=rx.oralStatus==='nil'?'Tercatat tidak diizinkan melalui mulut':rx.oralStatus==='oral'?'Tercatat diizinkan melalui mulut':'Belum tercatat';
 const lv=['3','4','5','6','7'].includes(rx.lv)?rx.lv:'belum tercatat',cair=['0','1','2','3','4'].includes(rx.cair)?rx.cair:'belum tercatat';
 const dateRx=dateOK(rx.date)?rx.date:'belum tercatat',by=typeof rx.by==='string'&&rx.by.trim()?rx.by.trim().slice(0,120):'belum tercatat';
 const lines=[
 'SANTAP | LAPORAN CATATAN UNTUK KONTROL',
 `Periode: ${start} sampai ${end} (${period} hari kalender)`,
 'Dibuat di perangkat pengguna pada '+localToday()+'. Tidak dikirim ke server.',
 '',
 'RENCANA YANG TERCATAT SAAT LAPORAN DIBUAT (bukan validasi klinis)',
 `Status pemberian melalui mulut: ${status}`,
 `Level tekstur makanan: ${lv}; level cairan: ${cair}`,
 `Penetap yang dicatat: ${by}; tanggal rencana: ${dateRx}`,
 'Ini adalah rencana terkini dalam perangkat; tidak membuktikan resep ini berlaku sepanjang seluruh periode laporan.',
 'Periksa dokumen asli tenaga kesehatan serta tanggal perubahan rencana untuk riwayat yang benar.',
 '',
 'CATATAN MAKAN',food,
 '',
 'CATATAN CAIRAN YANG DIMINUM MELALUI MULUT',drink,
 'Jumlah yang dicatat bukan ukuran total kebutuhan atau kecukupan cairan.',
 '',
 'PERAWATAN MULUT',
 `Hari dengan checklist sebelum makan: ${before}; setelah makan: ${after}.`,
 'Checklist mencatat kegiatan yang dilaporkan, bukan kualitas perawatan.',
 '',
 'BERAT BADAN TERUKUR',weighed,
 '',
 'RINCIAN HARI YANG TERCATAT (bukan gambaran asupan harian lengkap)',
 ...(daily.length?daily:['  Tidak ada catatan bertanggal pada periode ini.']),
 'Tanggal tanpa entri tidak ditampilkan. Angka minum hanya berasal dari entri yang disimpan.',
 '',
 'CATATAN PENGASUH (maksimal 10 entri terbaru)',
 ...(notes.length?notes:['  Tidak ada catatan tambahan dalam periode ini.']),
 '',
 'PENGAMATAN MAKAN DAN MENELAN (bukan diagnosis)',
 ...(observations.length?observations.slice().sort((a,b)=>b.d.localeCompare(a.d)).map(x=>`  ${x.d} | ${({'sebelum':'sebelum','saat':'saat','sesudah':'sesudah'})[x.moment]} | ${({'batuk':'Batuk/berdeham','tersedak':'Tersedak','suara':'Perubahan suara','sulit':'Kesulitan mengunyah/menelan','menolak':'Menolak makanan/minuman','lainnya':'Kejadian lain'})[x.event]} | ${x.reported?'Ditandai sudah disampaikan':'Belum ditandai sudah disampaikan'}${x.note?' | '+x.note.replace(/[\r\n]/g,' ').slice(0,280):''}`):['  Tidak ada pengamatan yang tercatat pada periode ini (bukan berarti tidak ada kejadian).']),
 'Catatan ini tidak menentukan apakah menelan aman, tidak memberi diagnosis atau mengubah level IDDSI.',
 '',
 'PERTANYAAN SAAT KONTROL',
 '  ___________________________________________________________',
 '  ___________________________________________________________',
 '',
 'PERINGATAN: Tidak ada catatan bukan berarti nilainya nol. Ringkasan ini bukan diagnosis,',
 'penilaian kecukupan gizi, verifikasi aman menelan, atau pengganti rencana tenaga kesehatan.',
 'Periksa informasi dan identitas pribadi dalam catatan sebelum mencetak atau membagikannya.'
 ];
 return {text:lines.join('\n'),period,start,end,counts:{meals:meals.length,drinks:drinks.length,weights:weights.length,observations:observations.length},generatedAt:new Date().toISOString()};
}
window.SANTAP_LAPORAN={generate,dateFrom,dateOK};
const select=$('controlPeriod'),preview=$('controlReportText'),status=$('controlReportStatus');if(!select||!preview||!status)return;
let ready=false;
const say=message=>{status.textContent=message};
function update(){
 try{const value=generate(localStorage,Number(select.value));preview.textContent=value.text;ready=true;say('Laporan dibuat dari catatan saat ini. Tinjau kembali sebelum mencetak atau membagikan.');return true}
 catch(err){ready=false;preview.textContent='';say(err.message||'Laporan gagal dibuat.');return false}
}
$('controlReportGenerate').addEventListener('click',update);
$('controlPeriod').addEventListener('change',()=>{ready=false;preview.textContent='Periode diubah. Pilih Buat laporan untuk memuat catatan terbaru.';say('Laporan perlu dibuat ulang.');});
$('controlReportCopy').addEventListener('click',async()=>{
 if(!update())return;
 try{await navigator.clipboard.writeText(preview.textContent);say('Laporan berhasil disalin. Pastikan penerima berwenang melihat catatan kesehatan.');}
 catch{say('Tidak dapat menyalin otomatis. Pilih teks laporan lalu salin secara manual.');}
});
const removePrint=()=>document.body.classList.remove('santap-print-report');
window.addEventListener('afterprint',removePrint);
$('controlReportPrint').addEventListener('click',()=>{
 if(!update())return;
 document.body.classList.add('santap-print-report');
 try{window.print()}catch{removePrint();say('Dialog cetak tidak tersedia pada browser ini. Gunakan fitur salin laporan.');}
});
// Bukan pengiriman data dan tidak mengubah sumber catatan.
})();
