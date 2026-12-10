'use strict';
// Standalone fixture with synthetic data. No real patient information.
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const {webcrypto}=require('node:crypto');
const root=path.resolve(__dirname,'..');
const tests=[];
function test(name,fn){tests.push({name,fn})}
function memory(seed={}){const entries=new Map(Object.entries(seed));return {
 entries,getItem(k){return entries.has(k)?entries.get(k):null},setItem(k,v){entries.set(k,String(v))},removeItem(k){entries.delete(k)},clear(){entries.clear()}
}}
function harness(seed){
 const storage=memory(seed),elements={};
 const doc={
  getElementById(id){return elements[id]||null},querySelectorAll(){return []},
 };
 for(const k of ['storageHealthWarning','storageHealthKeys'])elements[k]={hidden:true,textContent:''};
 const window={addEventListener() {},SANTAP_TAB_GUARD:{isLocked:()=>false}};
 const context={window,localStorage:storage,document:doc,TextEncoder,TextDecoder,crypto:webcrypto,atob,btoa,MutationObserver:undefined};
 vm.createContext(context);
 const code=fs.readFileSync(path.join(root,'santap-storage-health.js'),'utf8');
 vm.runInContext(code,context,{timeout:5000});
 return {storage,context,window,elements};
}
function runBackup(h){
 vm.runInContext(fs.readFileSync(path.join(root,'santap-backup.js'),'utf8'),h.context,{timeout:5000});
 return h.window.SANTAP_BACKUP;
}
function extractMainStore(h){
 const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
 const declaration=html.match(/^const store=\{[^\n]+\};/m)?.[0];
 assert.ok(declaration,'store declaration must exist');
 vm.runInContext(declaration+';globalThis.testStore=store;',h.context,{timeout:2000});
 return h.context.testStore;
}
const original='{JSON rusak';
test('missing values return fallback without false warning',()=>{const h=harness();assert.equal(h.window.SANTAP_STORAGE_HEALTH.read(h.storage,'meals','fallback'),'fallback');assert.equal(h.window.SANTAP_STORAGE_HEALTH.isLocked(),false)});
test('valid array is read normally',()=>{const h=harness({pulih_meals:'[]'});assert.equal(h.window.SANTAP_STORAGE_HEALTH.read(h.storage,'meals',null).length,0);assert.equal(h.window.SANTAP_STORAGE_HEALTH.isLocked(),false)});
test('invalid JSON is reported with accessible warning',()=>{const h=harness({pulih_meals:original});assert.equal(h.window.SANTAP_STORAGE_HEALTH.isLocked(),true);assert.equal(h.elements.storageHealthWarning.hidden,false);assert.ok(h.elements.storageHealthKeys.textContent.includes('meals'))});
test('malformed JSON not mutated by scanner and reader',()=>{const h=harness({pulih_meals:original});h.window.SANTAP_STORAGE_HEALTH.scan(h.storage);h.window.SANTAP_STORAGE_HEALTH.read(h.storage,'meals',[]);assert.equal(h.storage.getItem('pulih_meals'),original)});
test('array key with object root causes lock',()=>{const h=harness({pulih_meals:'{}'});assert.equal(h.window.SANTAP_STORAGE_HEALTH.isLocked(),true)});
test('object key with array root causes lock',()=>{const h=harness({pulih_rx:'[]'});assert.equal(h.window.SANTAP_STORAGE_HEALTH.isLocked(),true)});
test('null at array key causes lock',()=>{const h=harness({pulih_meals:'null'});assert.equal(h.window.SANTAP_STORAGE_HEALTH.isLocked(),true)});
test('nonboolean warfarin key causes lock',()=>{const h=harness({pulih_warfarin:'"ya"'});assert.equal(h.window.SANTAP_STORAGE_HEALTH.isLocked(),true)});
test('nonfinite goal JSON is rejected (wrong type)',()=>{const h=harness({pulih_drinkGoal:'"500"'});assert.equal(h.window.SANTAP_STORAGE_HEALTH.isLocked(),true)});
test('valid nullable goal does not lock',()=>{const h=harness({pulih_drinkGoal:'null'});assert.equal(h.window.SANTAP_STORAGE_HEALTH.isLocked(),false)});
test('invalid theme falls back without locking clinical records',()=>{const h=harness({pulih_theme:'"unknown"'});assert.equal(h.window.SANTAP_STORAGE_HEALTH.isLocked(),false);assert.equal(h.window.SANTAP_STORAGE_HEALTH.read(h.storage,'theme',null),null)});
test('large raw data causes lock without parsing',()=>{const h=harness({pulih_meals:'['+' '.repeat(900010)+']'});assert.equal(h.window.SANTAP_STORAGE_HEALTH.isLocked(),true)});
test('writes to corrupted key are blocked',()=>{const h=harness({pulih_meals:original});const store=extractMainStore(h);assert.equal(store.set('meals',[]),false);assert.equal(h.storage.getItem('pulih_meals'),original)});
test('unrelated writes are also blocked when any key corrupt',()=>{const h=harness({pulih_meals:original});const store=extractMainStore(h);assert.equal(store.set('rx',{lv:'4'}),false);assert.equal(h.storage.getItem('pulih_rx'),null)});
test('valid storage writes normally',()=>{const h=harness({pulih_meals:'[]'});const store=extractMainStore(h);assert.equal(store.set('meals',[]),true);assert.equal(h.storage.getItem('pulih_meals'),'[]')});
test('late corruption is caught at write time',()=>{const h=harness();const store=extractMainStore(h);h.storage.setItem('pulih_rx',original);assert.equal(store.set('meals',[]),false);assert.equal(h.elements.storageHealthWarning.hidden,false)});
test('wipe handler honors corruption lock',()=>{const html=fs.readFileSync(path.join(root,'index.html'),'utf8');assert.match(html,/if\(window\.SANTAP_STORAGE_HEALTH\.isLocked\(\)\)\{\$\('wipe'\)/)});
test('v6 module uses shared read and write guard',()=>{const src=fs.readFileSync(path.join(root,'santap-v6.js'),'utf8');assert.match(src,/SANTAP_STORAGE_HEALTH\.read\(localStorage,key,fallback\)/);assert.match(src,/SANTAP_STORAGE_HEALTH\.isLocked\(\)/)});
test('emergency export refuses when data healthy',async()=>{const h=harness({pulih_meals:'[]'});const backup=runBackup(h);await assert.rejects(backup.encryptEmergency(h.storage,'password-panjang-aman'),/Salinan darurat hanya tersedia/)});
test('emergency encrypted export hides raw malformed JSON',async()=>{const h=harness({pulih_meals:original,pulih_rx:JSON.stringify({lv:'4'})});const backup=runBackup(h);const encoded=await backup.encryptEmergency(h.storage,'password-panjang-aman');assert.ok(!encoded.includes(original));assert.ok(!encoded.includes('lv'));const data=JSON.parse(encoded);assert.equal(data.format,'santap-emergency-encrypted-v1');assert.equal(data.cipher,'AES-256-GCM');const secret=await webcrypto.subtle.importKey('raw',new TextEncoder().encode('password-panjang-aman'),'PBKDF2',false,['deriveKey']);const key=await webcrypto.subtle.deriveKey({name:'PBKDF2',salt:Buffer.from(data.salt,'base64'),iterations:250000,hash:'SHA-256'},secret,{name:'AES-GCM',length:256},false,['decrypt']);const plain=await webcrypto.subtle.decrypt({name:'AES-GCM',iv:Buffer.from(data.iv,'base64')},key,Buffer.from(data.ciphertext,'base64'));const parsed=JSON.parse(new TextDecoder().decode(plain));assert.equal(parsed.records.meals,original);assert.equal(parsed.records.rx,'{"lv":"4"}');assert.equal(h.storage.getItem('pulih_meals'),original)});
test('emergency archive is rejected by normal restore',async()=>{const h=harness({pulih_meals:original});const backup=runBackup(h);const encoded=await backup.encryptEmergency(h.storage,'password-panjang-aman');await assert.rejects(backup.decrypt(encoded,'password-panjang-aman'),/Format atau algoritma cadangan tidak dikenal/)});
test('emergency export rejects weak password',async()=>{const h=harness({pulih_meals:original});const backup=runBackup(h);await assert.rejects(backup.encryptEmergency(h.storage,'short'),/Kata sandi minimal 12/)});
test('normal encrypted backup path remains functional',async()=>{const h=harness({pulih_meals:'[]'});const backup=runBackup(h);const sample=vm.runInContext('({format:"santap-local-data-v1",appVersion:"6.0-beta5.5",createdAt:new Date().toISOString(),records:{meals:[]}})',h.context);const encrypted=await backup.encrypt(sample,'password-panjang-aman');const decrypted=await backup.decrypt(encrypted,'password-panjang-aman');assert.equal(decrypted.records.meals.length,0)});
test('valid restore removes malformed raw only after explicit call',()=>{const h=harness({pulih_meals:original});const backup=runBackup(h);const data=vm.runInContext('({format:"santap-local-data-v1",appVersion:"6.0-beta5.5",createdAt:new Date().toISOString(),records:{meals:[]}})',h.context);assert.equal(h.storage.getItem('pulih_meals'),original);backup.applyRestore(h.storage,data);assert.equal(h.storage.getItem('pulih_meals'),'[]');assert.equal(h.window.SANTAP_STORAGE_HEALTH.isLocked(),true,'current tab stays locked until reload');const reloaded=harness({pulih_meals:h.storage.getItem('pulih_meals')});assert.equal(reloaded.window.SANTAP_STORAGE_HEALTH.isLocked(),false)});
test('malformed restore rejected without storage mutation',()=>{const h=harness({pulih_meals:original});const backup=runBackup(h);assert.throws(()=>backup.applyRestore(h.storage,{format:'invalid',records:{meals:[]}}));assert.equal(h.storage.getItem('pulih_meals'),original)});
(async()=>{
 let passed=0;
 for(const t of tests){try{await t.fn();passed++;process.stdout.write('PASS '+t.name+'\n')}catch(err){process.stderr.write('FAIL '+t.name+'\n'+(err?.stack||err)+'\n')}}
 console.log(`RESULT ${passed}/${tests.length}`);
 if(passed!==tests.length)process.exitCode=1;
})();
