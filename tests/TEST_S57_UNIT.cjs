/* Author-written synthetic tests S57: no application scripts from upstream installers or external network. */
'use strict';
const fs=require('node:fs'), path=require('node:path'), vm=require('node:vm'), assert=require('node:assert/strict');
const {webcrypto}=require('node:crypto');
const root=path.resolve(__dirname,'..');
const failures=[],passed=[];
async function test(id,fn){try{await fn();passed.push(id);console.log('PASS',id)}catch(err){failures.push({id,message:err.message});console.log('FAIL',id,err.stack)}}
function makeStorage(seed={}){const values=new Map(Object.entries(seed));return {getItem:k=>values.has(k)?values.get(k):null,setItem(k,v){values.set(k,String(v))},removeItem(k){values.delete(k)},snapshot:()=>Object.fromEntries(values)};}
function run(src,extra={}){
 const win={SANTAP_STORAGE_HEALTH:{isLocked:()=>false},SANTAP_TAB_GUARD:{isLocked:()=>false}};
 const context=vm.createContext({window:win,document:{getElementById:()=>null},localStorage:makeStorage(),console,TextEncoder,TextDecoder,crypto:webcrypto,Date,URL,Blob,Uint8Array,atob,btoa,setTimeout,...extra});
 vm.runInContext(fs.readFileSync(path.join(root,src),'utf8'),context,{timeout:1000,filename:src});return context;
}
const d=()=>{const x=new Date();return [x.getFullYear(),String(x.getMonth()+1).padStart(2,'0'),String(x.getDate()).padStart(2,'0')].join('-')};
const earlier=days=>{const n=new Date();n.setDate(n.getDate()-days);return [n.getFullYear(),String(n.getMonth()+1).padStart(2,'0'),String(n.getDate()).padStart(2,'0')].join('-')};
const obs=(date=d(),extra={})=>({d:date,moment:'saat',event:'batuk',note:'Batuk saat minum',reported:false,...extra});
(async()=>{
 const o=run('santap-observasi.js'), lib=o.window.SANTAP_OBSERVASI;
 await test('S57-01-valid-date-today',()=>assert.equal(lib.validEntry(obs()),true));
 await test('S57-02-future-date-rejected',()=>assert.equal(lib.validEntry(obs('2100-01-01')),false));
 await test('S57-03-impossible-calendar-rejected',()=>assert.equal(lib.validEntry(obs('2026-02-30')),false));
 await test('S57-04-out-of-bounds-note-rejected',()=>assert.equal(lib.validEntry(obs(d(),{note:'x'.repeat(281)})),false));
 await test('S57-05-unknown-symptom-rejected',()=>assert.equal(lib.validEntry(obs(d(),{event:'aman-menelan'})),false));
 await test('S57-06-extra-field-rejected',()=>assert.equal(lib.validEntry(obs(d(),{riskScore:0})),false));
 await test('S57-07-unknown-moment-rejected',()=>assert.equal(lib.validEntry(obs(d(),{moment:'besok'})),false));
 const store=makeStorage();
 await test('S57-08-write-read-roundtrip',()=>{assert.equal(lib.save(store,[obs()]),true);assert.deepEqual(JSON.parse(JSON.stringify(lib.load(store))),[obs()]);});
 await test('S57-09-corrupt-json-fail-closed',()=>{assert.throws(()=>lib.load(makeStorage({pulih_swallowObservations:'{broken'})),/tidak terbaca/)});
 await test('S57-10-array-tamper-fail-closed',()=>{assert.throws(()=>lib.load(makeStorage({pulih_swallowObservations:JSON.stringify([obs(d(),{event:'sembuh'})])})),/tidak sesuai/)});
 await test('S57-11-quota-failure-no-success',()=>{const broken={setItem(){throw Error('quota')}};assert.equal(lib.save(broken,[obs()]),false)});
 await test('S57-12-tab-lock-prevents-write',()=>{o.window.SANTAP_TAB_GUARD.isLocked=()=>true;assert.equal(lib.save(store,[obs()]),false);o.window.SANTAP_TAB_GUARD.isLocked=()=>false;});
 await test('S57-13-storage-lock-prevents-write',()=>{o.window.SANTAP_STORAGE_HEALTH.isLocked=()=>true;assert.equal(lib.save(store,[obs()]),false);o.window.SANTAP_STORAGE_HEALTH.isLocked=()=>false});
 const rr=run('santap-laporan.js').window.SANTAP_LAPORAN;
 const rStore=makeStorage({pulih_swallowObservations:JSON.stringify([obs(d(),{note:'<img src=x onerror=alert(1)>'}),obs(earlier(10),{event:'tersedak'}),obs(earlier(31))])});
 await test('S57-14-report-7-day-filter',()=>{const r=rr.generate(rStore,7);assert.equal(r.counts.observations,1);assert.match(r.text,/PENGAMATAN MAKAN DAN MENELAN/);assert.match(r.text,/Batuk\/berdeham/);assert.doesNotMatch(r.text,/Tersedak/)});
 await test('S57-15-report-14-day-filter',()=>{const r=rr.generate(rStore,14);assert.equal(r.counts.observations,2);assert.match(r.text,/Tersedak/)});
 await test('S57-16-report-30-day-filter',()=>assert.equal(rr.generate(rStore,30).counts.observations,2));
 await test('S57-17-report-missing-is-not-no-event',()=>{const r=rr.generate(makeStorage(),7);assert.match(r.text,/bukan berarti tidak ada kejadian/)});
 await test('S57-18-report-tampered-rejected',()=>{const wrong=makeStorage({pulih_swallowObservations:JSON.stringify([obs(d(),{event:'xyz'})])});assert.throws(()=>rr.generate(wrong,7),/tidak sah/)});
 await test('S57-19-report-readonly',()=>{const before=JSON.stringify(rStore.snapshot());rr.generate(rStore,7);assert.equal(JSON.stringify(rStore.snapshot()),before)});
 const bc=run('santap-backup.js'),b=bc.window.SANTAP_BACKUP;const toRealm=obj=>vm.runInContext('JSON.parse('+JSON.stringify(JSON.stringify(obj))+')',bc);
 await test('S57-20-backup-validation-accepts-new-data',()=>{const x={format:'santap-local-data-v1',appVersion:'6.0-beta5.7',createdAt:new Date().toISOString(),records:{swallowObservations:[obs()]}};b.validateData(toRealm(x))});
 await test('S57-21-legacy-backup-compatible',()=>{const x={format:'santap-local-data-v1',appVersion:'6.0-beta5.6',createdAt:new Date().toISOString(),records:{meals:[]}};b.validateData(toRealm(x))});
 await test('S57-22-backup-tampered-event-rejected',()=>{const x={format:'santap-local-data-v1',appVersion:'6.0-beta5.7',createdAt:new Date().toISOString(),records:{swallowObservations:[obs(d(),{event:'normal'})]}};assert.throws(()=>b.validateData(toRealm(x)),/tidak valid/)});
 await test('S57-23-backup-crypto-roundtrip',async()=>{const x={format:'santap-local-data-v1',appVersion:'6.0-beta5.7',createdAt:new Date().toISOString(),records:{swallowObservations:[obs()]}};const y=await b.decrypt(await b.encrypt(toRealm(x),'SandiKuat1234Mungkin'), 'SandiKuat1234Mungkin'); assert.equal(JSON.stringify(y),JSON.stringify(x))});
 await test('S57-24-restore-add-new-key',()=>{const storage=makeStorage({pulih_meals:'[]'});const x={format:'santap-local-data-v1',appVersion:'6.0-beta5.7',createdAt:new Date().toISOString(),records:{swallowObservations:[obs()]}};b.applyRestore(storage,toRealm(x));assert.equal(JSON.parse(storage.getItem('pulih_swallowObservations')).length,1)});
 await test('S57-25-restore-legacy-removes-new-after-confirmation',()=>{const storage=makeStorage({pulih_swallowObservations:JSON.stringify([obs()])});const x={format:'santap-local-data-v1',appVersion:'6.0-beta5.6',createdAt:new Date().toISOString(),records:{meals:[]}};b.applyRestore(storage,toRealm(x));assert.equal(storage.getItem('pulih_swallowObservations'),null)});
 await test('S57-26-invalid-restore-preserves-existing',()=>{const storage=makeStorage({pulih_swallowObservations:JSON.stringify([obs()])});const before=JSON.stringify(storage.snapshot());const x={format:'santap-local-data-v1',appVersion:'6.0-beta5.7',createdAt:new Date().toISOString(),records:{swallowObservations:[obs(d(),{note:'x'.repeat(281)})]}};assert.throws(()=>b.applyRestore(storage,toRealm(x)));assert.equal(JSON.stringify(storage.snapshot()),before)});
 const report={project_id:'SANTAP',candidate_version:'6.0-beta5.7',method:'Node VM (self-authored test), synthetic fixtures',node:process.version,passed,failures,total:passed.length+failures.length};
 fs.writeFileSync(path.join(root,'tests/S57_UNIT_RESULTS.json'),JSON.stringify(report,null,2));console.log(`RESULT ${passed.length}/${report.total} passing`);process.exit(failures.length?1:0);
})().catch(err=>{console.error(err);process.exit(1)});
