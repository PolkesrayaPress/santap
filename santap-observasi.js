/* SANTAP v6.0-beta5.9 | Jurnal pengamatan pengasuh, bukan penilaian disfagia. */
(()=>{'use strict';
const $=id=>document.getElementById(id);
const STORAGE_KEY='pulih_swallowObservations';
const MOMENTS=Object.freeze({sebelum:'Sebelum makan/minum',saat:'Saat makan/minum',sesudah:'Setelah makan/minum'});
const EVENTS=Object.freeze({batuk:'Batuk atau berdeham',tersedak:'Tersedak',suara:'Suara berubah setelah makan/minum',sulit:'Kesulitan mengunyah atau menelan yang terlihat',menolak:'Menolak makanan atau minuman',lainnya:'Kejadian lain'});
const escapeHTML=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const today=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
const validDate=d=>typeof d==='string'&&/^(?:19|20|21)\d{2}-\d{2}-\d{2}$/.test(d)&&!Number.isNaN(Date.parse(d+'T00:00:00Z'))&&new Date(d+'T00:00:00Z').toISOString().slice(0,10)===d&&d<=today();
const validEntry=x=>Boolean(x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).sort().join('|')==='d|event|moment|note|reported'&&validDate(x.d)&&Object.hasOwn(MOMENTS,x.moment)&&Object.hasOwn(EVENTS,x.event)&&typeof x.note==='string'&&x.note.length<=280&&typeof x.reported==='boolean');
function load(storage){const raw=storage.getItem(STORAGE_KEY);if(raw===null)return [];
 if(raw.length>900000)throw Error('Data pengamatan terlalu besar.');let xs;try{xs=JSON.parse(raw)}catch{throw Error('Catatan pengamatan tidak terbaca. Jangan menimpa data; pulihkan cadangan.');}
 if(!Array.isArray(xs)||xs.length>500||xs.some(x=>!validEntry(x)))throw Error('Format catatan pengamatan tidak sesuai. Jangan menimpa data.');return xs;
}
function save(storage,rows){if(window.SANTAP_STORAGE_HEALTH?.isLocked()||window.SANTAP_TAB_GUARD?.isLocked())return false;
 try{storage.setItem(STORAGE_KEY,JSON.stringify(rows));return true}catch{return false}}
window.SANTAP_OBSERVASI=Object.freeze({MOMENTS,EVENTS,validDate,validEntry,load,save});
const date=$('obsDate'),moment=$('obsMoment'),event=$('obsEvent'),note=$('obsNote'),reported=$('obsReported'),button=$('obsSave'),cancel=$('obsCancel'),history=$('obsHistory'),status=$('obsStatus');
if(!date||!moment||!event||!note||!reported||!button||!cancel||!history||!status)return;
const PAGE_SIZE=30;let pageIndex=0;
let rows=[];let editingIndex=null;let previousAutoDate=today();date.value=previousAutoDate;date.max=previousAutoDate;
function say(message){status.textContent=message}
function resetForm(){editingIndex=null;date.value=today();date.max=today();previousAutoDate=today();moment.value='';event.value='';note.value='';reported.checked=false;button.textContent='Simpan pengamatan';cancel.hidden=true;}
function beginEdit(index){if(!Number.isInteger(index)||index<0||index>=rows.length)return false;
 if(window.SANTAP_STORAGE_HEALTH?.isLocked()||window.SANTAP_TAB_GUARD?.isLocked()){say('Penyuntingan diblokir. Periksa data atau tab lain.');return false;}
 const x=rows[index];editingIndex=index;date.value=x.d;moment.value=x.moment;event.value=x.event;note.value=x.note;reported.checked=x.reported;
 button.textContent='Simpan perubahan';cancel.hidden=false;say('Mode ubah. Periksa isi catatan lalu simpan, atau pilih Batal perubahan.');date.focus();return true;
}
function orderedRows(){return rows.map((entry,index)=>({entry,index})).sort((a,b)=>b.entry.d.localeCompare(a.entry.d)||b.index-a.index)}
function render(){
 const ordered=orderedRows();const total=ordered.length;const pageCount=Math.max(1,Math.ceil(total/PAGE_SIZE));
 pageIndex=Math.max(0,Math.min(pageIndex,pageCount-1));
 const offset=pageIndex*PAGE_SIZE;const visible=ordered.slice(offset,offset+PAGE_SIZE);
 const pager=total>PAGE_SIZE?`<div class="obs-history-pages"><p class="small" role="status">Menampilkan ${offset+1}–${Math.min(offset+PAGE_SIZE,total)} dari ${total} catatan · Halaman ${pageIndex+1} dari ${pageCount}</p><nav class="row" aria-label="Halaman riwayat pengamatan"><button type="button" class="btn ghost" data-obs-page="prev" ${pageIndex===0?'disabled':''} aria-label="Tampilkan pengamatan lebih baru">&#8592; Lebih baru</button><button type="button" class="btn ghost" data-obs-page="next" ${pageIndex>=pageCount-1?'disabled':''} aria-label="Tampilkan pengamatan lebih lama">Lebih lama &#8594;</button></nav></div>`:total?`<p class="small">Menampilkan 1–${total} dari ${total} catatan.</p>`:'';
 history.innerHTML=total?`<table class="stack"><thead><tr><th>Tanggal</th><th>Waktu</th><th>Yang terlihat</th><th>Pelaporan</th><th>Aksi</th></tr></thead><tbody>${visible.map(({entry:x,index})=>`<tr><td>${escapeHTML(x.d)}</td><td>${MOMENTS[x.moment]}</td><td>${EVENTS[x.event]}${x.note?`<br><span class="small">${escapeHTML(x.note)}</span>`:''}</td><td>${x.reported?'Ditandai sudah disampaikan':'Belum ditandai'}</td><td><button type="button" class="btn ghost" data-obs-edit="${index}" aria-label="Ubah pengamatan ${escapeHTML(x.d)}">Ubah</button> <button type="button" class="btn ghost" data-obs-delete="${index}" aria-label="Hapus pengamatan ${escapeHTML(x.d)}">Hapus</button></td></tr>`).join('')}</tbody></table>${pager}`:'<p class="small">Belum ada pengamatan tercatat. Hal ini tidak membuktikan tidak ada kejadian.</p>';
}
function reload(){resetForm();pageIndex=0;try{rows=load(localStorage);render()}catch(error){rows=[];history.textContent=error.message;say('Data pengamatan bermasalah. Penyuntingan diblokir; jangan menghapus penyimpanan situs.')}}
function add(){const candidate={d:date.value,moment:moment.value,event:event.value,note:note.value.trim(),reported:reported.checked};
 if(!validEntry(candidate)){say('Belum disimpan. Periksa tanggal tidak di masa depan, waktu kejadian, jenis pengamatan, dan panjang catatan.');return false}
 if(editingIndex===null&&rows.length>=500){say('Batas 500 catatan tercapai. Buat cadangan terenkripsi sebelum mengelola riwayat.');return false}
 if(editingIndex!==null&&(editingIndex<0||editingIndex>=rows.length)){say('Catatan yang dipilih sudah tidak tersedia. Muat ulang sebelum melanjutkan.');return false}
 const wasEditing=editingIndex!==null;const next=rows.slice();if(wasEditing)next[editingIndex]=candidate;else next.push(candidate);if(!save(localStorage,next)){say('Tidak tersimpan. Periksa peringatan data, tab lain, atau ruang penyimpanan perangkat.');return false}
 rows=next;if(wasEditing){const position=orderedRows().findIndex(x=>x.index===editingIndex);pageIndex=position>=0?Math.floor(position/PAGE_SIZE):0;}else pageIndex=0;resetForm();say(wasEditing?'Perubahan pengamatan tersimpan. Periksa laporan kontrol jika diperlukan.':'Pengamatan tersimpan. Jika ada gejala mengkhawatirkan, jangan menunda pertolongan.');render();return true;
}
function remove(index){if(!Number.isInteger(index)||index<0||index>=rows.length)return false;
 if(!window.confirm('Hapus satu catatan pengamatan ini secara permanen? Buat cadangan terlebih dahulu jika catatan diperlukan untuk kontrol.')){say('Penghapusan dibatalkan. Catatan tidak berubah.');return false;}
 const next=rows.filter((_,i)=>i!==index);if(!save(localStorage,next)){say('Tidak dapat menghapus. Catatan sebelumnya tetap tersedia.');return false}
 rows=next;resetForm();say('Catatan pengamatan dihapus.');render();return true;
}
button.addEventListener('click',add);
cancel.addEventListener('click',()=>{resetForm();say('Perubahan dibatalkan. Catatan tersimpan tidak diubah.');});
history.addEventListener('click',ev=>{const pageButton=ev.target.closest('button[data-obs-page]');if(pageButton){if(pageButton.disabled)return;const delta=pageButton.dataset.obsPage==='prev'?-1:1;const max=Math.max(0,Math.ceil(rows.length/PAGE_SIZE)-1);pageIndex=Math.max(0,Math.min(max,pageIndex+delta));render();return;}const edit=ev.target.closest('button[data-obs-edit]');if(edit){beginEdit(Number(edit.dataset.obsEdit));return;}const del=ev.target.closest('button[data-obs-delete]');if(del)remove(Number(del.dataset.obsDelete))});
window.addEventListener('santap:day-changed',()=>{const next=today();date.max=next;if(editingIndex===null&&date.value===previousAutoDate)date.value=next;previousAutoDate=next});
window.addEventListener('santap:reset',()=>{reload();say('Daftar pengamatan diperiksa setelah penghapusan data.');});
reload();
})();
