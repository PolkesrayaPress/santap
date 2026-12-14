/* SANTAP FIX-03: pembaca data lokal gagal-tertutup bila JSON tidak terbaca.
   Tidak menghapus ataupun memperbaiki catatan secara otomatis. */
(()=>{'use strict';
const TYPES=Object.freeze({
 vals:'object',rx:'object',meals:'array',prods:'array',drink:'array',drinkGoal:'number-or-null',
 oralChecks:'object',weight:'array',vitk:'array',warfarin:'boolean',care:'object',
 visits:'array',menuPlans:'array',swallowObservations:'array',theme:'theme'
});
const MAX_RECORD=900000;
const own=(obj,key)=>Object.prototype.hasOwnProperty.call(obj,key);
function typeOK(value,type){
 if(type==='array')return Array.isArray(value);
 if(type==='object')return value!==null&&typeof value==='object'&&!Array.isArray(value);
 if(type==='number-or-null')return value===null||(typeof value==='number'&&Number.isFinite(value));
 if(type==='theme')return value==='dark'||value==='light'||value===null;
 return typeof value===type;
}
function validObservation(x){
 return x!==null&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).sort().join('|')==='d|event|moment|note|reported'&&/^(?:19|20|21)\d{2}-\d{2}-\d{2}$/.test(x.d)&&!Number.isNaN(Date.parse(x.d+'T00:00:00Z'))&&new Date(x.d+'T00:00:00Z').toISOString().slice(0,10)===x.d&&x.d<=new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10)&&
 ['sebelum','saat','sesudah'].includes(x.moment)&&['batuk','tersedak','suara','sulit','menolak','lainnya'].includes(x.event)&&typeof x.note==='string'&&x.note.length<=280&&typeof x.reported==='boolean';
}
function scan(storage){
 const issues=[];
 for(const [key,type] of Object.entries(TYPES)){
  if(key==='theme')continue; // Preferensi visual bukan catatan kesehatan.
  let raw;
  try{raw=storage.getItem('pulih_'+key)}catch{issues.push({key:'storage',reason:'Penyimpanan browser tidak dapat dibaca.'});break}
  if(raw===null)continue;
  if(raw.length>MAX_RECORD){issues.push({key,reason:'Ukuran data tidak wajar.'});continue}
  let value;
  try{value=JSON.parse(raw)}catch{issues.push({key,reason:'Format JSON tidak dapat dibaca.'});continue}
  if(!typeOK(value,type))issues.push({key,reason:'Jenis data tidak sesuai.'});
  else if(key==='swallowObservations'&&(value.length>500||value.some(x=>!validObservation(x))))issues.push({key,reason:'Isi pengamatan tidak sesuai.'});
 }
 return issues;
}
const warning=document.getElementById('storageHealthWarning');
const detail=document.getElementById('storageHealthKeys');
let locked=false;
function warn(issues){
 locked=true;
 if(warning){warning.hidden=false;if(detail)detail.textContent=issues.map(i=>i.key).join(', ')||'penyimpanan browser';}
 freeze();
}
function check(storage){const issues=scan(storage);if(issues.length)warn(issues);return {locked:locked||issues.length>0,issues}}
function read(storage,key,fallback){
 if(!own(TYPES,key))return fallback;
 let raw;
 try{raw=storage.getItem('pulih_'+key)}catch{if(key!=='theme')warn([{key:'storage'}]);return fallback}
 if(raw===null)return fallback;
 let value;
 try{value=JSON.parse(raw)}catch{if(key!=='theme')warn([{key}]);return fallback}
 if(!typeOK(value,TYPES[key])){if(key!=='theme')warn([{key}]);return fallback}
 return value;
}
function freeze(){
 if(!locked)return;
 document.querySelectorAll('main input, main textarea, main select, main button').forEach(control=>{
  if(control.closest('#backupCard'))return; // Pengguna masih boleh memulihkan cadangan yang sah.
  if(control.tagName==='TEXTAREA'||(control.tagName==='INPUT'&&['text','number','password','search','email','tel','url'].includes(control.type)))control.readOnly=true;
  else control.disabled=true;
 });
}
const initial=check(localStorage);
window.SANTAP_STORAGE_HEALTH=Object.freeze({scan,check,read,isLocked:()=>locked||check(localStorage).locked});
if(initial.locked){
 window.addEventListener('load',freeze,{once:true});
 // Permintaan render ulang kontrol tidak boleh membuka penulisan pada data rusak.
 if(typeof MutationObserver==='function')new MutationObserver(()=>{if(locked)freeze()}).observe(document.getElementById('isi'),{childList:true,subtree:true});
}
})();
