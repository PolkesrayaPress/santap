'use strict';
// Authored scope regression, inspected application JS is only executed inside a Node VM.
const {readFileSync,writeFileSync}=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const {webcrypto}=require('node:crypto');const root=path.resolve(__dirname,'..'),checks=[];
function storage(seed={}){const m=new Map(Object.entries(seed));return {getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k),snapshot:()=>Object.fromEntries(m)};}
function ctx(name){let window={SANTAP_STORAGE_HEALTH:{isLocked:()=>false},SANTAP_TAB_GUARD:{isLocked:()=>false}};
 const obj=vm.createContext({window,localStorage:storage(),document:{getElementById:()=>null},Date,TextEncoder,TextDecoder,crypto:webcrypto,Uint8Array,btoa,atob,setTimeout,console});vm.runInContext(readFileSync(path.join(root,name),'utf8'),obj,{timeout:1000});return obj;}
const current=()=>new Date().toLocaleDateString('sv-SE');
const record=(note='Test')=>({d:current(),moment:'saat',event:'batuk',note,reported:false});
const blob=(version,arr)=>({format:'santap-local-data-v1',appVersion:version,createdAt:new Date().toISOString(),records:{swallowObservations:arr}});
async function check(id,fn){try{await fn();checks.push({id,status:'PASS'});console.log('PASS',id)}catch(e){checks.push({id,status:'FAIL',error:String(e).slice(0,250)});console.log('FAIL',id,String(e))}}
(async()=>{
 const O=ctx('santap-observasi.js').window.SANTAP_OBSERVASI;
 await check('S510-R01-original-record-contract',()=>{assert.equal(O.validEntry(record()),true);assert.equal(O.validEntry({...record(),reported:'yes'}),false)});
 await check('S510-R02-key-and-schema-identical',()=>{const s=storage({pulih_swallowObservations:JSON.stringify([record('abc')])});assert.equal(O.load(s).length,1);assert.equal(O.save(s,[record('def')]),true);assert.equal(JSON.parse(s.getItem('pulih_swallowObservations'))[0].note,'def')});
 await check('S510-R03-corrupt-refused',()=>assert.throws(()=>O.load(storage({pulih_swallowObservations:'not json'}))));
 await check('S510-R04-too-many-rejected',()=>assert.throws(()=>O.load(storage({pulih_swallowObservations:JSON.stringify(Array(501).fill(record()))}))));
 const x=ctx('santap-backup.js'),B=x.window.SANTAP_BACKUP,realm=o=>vm.runInContext('JSON.parse('+JSON.stringify(JSON.stringify(o))+')',x);
 await check('S510-R05-new-export-version-only',()=>{const out=B.readCurrent(storage({pulih_swallowObservations:JSON.stringify([record()])}));assert.equal(out.appVersion,'6.0-beta5.10');assert.equal(out.records.swallowObservations.length,1)});
 await check('S510-R06-old-backup-valid',()=>B.validateData(realm(blob('6.0-beta5.9',[record()]))));
 await check('S510-R07-old-restored-without-loss',()=>{const s=storage();B.applyRestore(s,realm(blob('6.0-beta5.7',[record()])));assert.equal(JSON.parse(s.getItem('pulih_swallowObservations')).length,1)});
 await check('S510-R08-backup-aes256-gcm-roundtrip',async()=>{const d=realm(blob('6.0-beta5.10',[record('synthetic')]));const c=await B.encrypt(d,'SandiUjiKuat12345678');const plain=await B.decrypt(c,'SandiUjiKuat12345678');assert.equal(JSON.stringify(plain),JSON.stringify(d))});
 await check('S510-R09-wrong-password-rejected',async()=>{const d=realm(blob('6.0-beta5.10',[record()]));const c=await B.encrypt(d,'SandiUjiKuat12345678');await assert.rejects(()=>B.decrypt(c,'SandiTidakBenar987654321'))});
 const L=ctx('santap-laporan.js').window.SANTAP_LAPORAN;
 await check('S510-R10-control-report-unfiltered',()=>{const s=storage({pulih_swallowObservations:JSON.stringify([record('batuk siang'),record('kejadian lain')])});const b=JSON.stringify(s.snapshot());const report=L.generate(s,7);assert.equal(report.counts.observations,2);assert.match(report.text,/batuk siang/);assert.equal(JSON.stringify(s.snapshot()),b)});
 await check('S510-R11-restore-invalid-no-overwrite',()=>{const s=storage({pulih_swallowObservations:JSON.stringify([record()])});const before=JSON.stringify(s.snapshot());assert.throws(()=>B.applyRestore(s,realm(blob('6.0-beta5.10',[{...record(),note:'z'.repeat(400)}]))));assert.equal(JSON.stringify(s.snapshot()),before)});
 await check('S510-R12-no-ai-in-new-observation',()=>{const s=readFileSync(path.join(root,'santap-observasi.js'),'utf8');assert.doesNotMatch(s,/\bfetch\s*\(|XMLHttpRequest|navigator\.sendBeacon/)});
 const out={project_id:'SANTAP',version:'6.0-beta5.10',env:process.version+' Node VM real WebCrypto synthetic',passed:checks.filter(c=>c.status==='PASS').length,total:checks.length,cases:checks};writeFileSync(path.join(root,'tests/S510_REGRESSION_RESULTS.json'),JSON.stringify(out,null,2));console.log('RESULT',out.passed,'/',out.total);process.exit(out.passed===out.total?0:1);
})().catch(e=>{console.error(e);process.exit(1)});
