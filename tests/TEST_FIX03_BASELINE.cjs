// Reproduksi bug sebelum patch. Jalankan hanya terhadap salinan beta5.4 yang tidak diubah.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(process.argv[2],'utf8');
const declaration=html.match(/^const store=\{[^\n]+\};/m)?.[0];
if(!declaration)throw Error('Pembaca data lama tidak ditemukan');
const data=new Map([['pulih_meals','{rusak']]);
const localStorage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
const ctx={localStorage,window:{SANTAP_TAB_GUARD:{isLocked:()=>false}}};vm.createContext(ctx);
vm.runInContext(declaration+'\nthis.store=store;',ctx);
assert.deepEqual(JSON.stringify(ctx.store.get('meals',[])),'[]');
assert.equal(ctx.store.set('meals',[{d:'2026-12-10',t:'siang',s:25,n:'contoh'}]),false,'Data rusak harus memblokir penimpaan otomatis');
assert.equal(data.get('pulih_meals'),'{rusak');
