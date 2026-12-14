/* SANTAP v6.0-beta4: pengaman edit tab lama (best-effort, bukan kunci database). */
(()=>{'use strict';
const OWNED=new Set(['pulih_vals','pulih_rx','pulih_meals','pulih_prods','pulih_drink','pulih_drinkGoal','pulih_oralChecks','pulih_weight','pulih_vitk','pulih_warfarin','pulih_care','pulih_visits','pulih_menuPlans','pulih_swallowObservations']);
const warning=document.getElementById('tabDataWarning');
const reload=document.getElementById('tabDataReload');
let locked=false;
function freezeControls(){
 document.querySelectorAll('main input, main textarea, main select, main button').forEach(el=>{
  if(el===reload)return;
  // Biarkan teks yang belum tersimpan dapat dipilih/disalin, tetapi tidak dapat diubah.
  if(el.tagName==='TEXTAREA'||(el.tagName==='INPUT'&&['text','number','password','search','email','tel','url'].includes(el.type))){
   el.readOnly=true;
  }else el.disabled=true;
 });
}
const observer=typeof MutationObserver==='function'?new MutationObserver(()=>{if(locked)freezeControls()}):null;
function lock(){
 if(locked)return;
 locked=true;
 if(warning){warning.hidden=false;warning.focus({preventScroll:true})}
 freezeControls();
 if(observer)observer.observe(document.getElementById('isi'),{childList:true,subtree:true});
}
window.SANTAP_TAB_GUARD=Object.freeze({isLocked:()=>locked});
window.addEventListener('storage',event=>{
 if(event.storageArea&&event.storageArea!==localStorage)return;
 // Perubahan tema tidak memengaruhi catatan; clear() dapat menghapus seluruh catatan.
 if(event.key===null||OWNED.has(event.key))lock();
});
if(reload)reload.addEventListener('click',()=>location.reload());
})();
