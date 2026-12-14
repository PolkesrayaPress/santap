'use strict';
// Authored for S59. Runs reviewed application code in a restricted VM with synthetic data.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const {webcrypto}=require('node:crypto');const root=path.resolve(__dirname,'..');const results=[];
function storage(seed={}){const data=new Map(Object.entries(seed));return {getItem:k=>data.has(k)?data.get(k):null,setItem(k,v){data.set(k,String(v))},removeItem:k=>data.delete(k),snapshot:()=>Object.fromEntries(data)};}
function load(name){const win={SANTAP_STORAGE_HEALTH:{isLocked:()=>false},SANTAP_TAB_GUARD:{isLocked:()=>false}};const ctx=vm.createContext({window:win,localStorage:storage(),document:{getElementById:()=>null},Date,TextEncoder,TextDecoder,crypto:webcrypto,Uint8Array,btoa,atob,setTimeout,console});vm.runInContext(fs.readFileSync(path.join(root,name),'utf8'),ctx,{timeout:1000});return ctx;}
const today=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
const entry=(note='Valid')=>({d:today(),moment:'saat',event:'batuk',note,reported:false});
const data=(version,entries)=>({format:'santap-local-data-v1',appVersion:version,createdAt:new Date().toISOString(),records:{swallowObservations:entries}});
const check=async(id,fn)=>{try{await fn();results.push({id,status:'PASS'});console.log('PASS',id)}catch(e){results.push({id,status:'FAIL',error:String(e).slice(0,300)});console.log('FAIL',id,String(e))}};
(async()=>{
 const obs=load('santap-observasi.js').window.SANTAP_OBSERVASI;
 await check('S59-R01-old-record-valid',()=>assert.equal(obs.validEntry(entry()),true));
 await check('S59-R02-edit-preserves-data-schema',()=>{const s=storage({pulih_swallowObservations:JSON.stringify([entry()])});const changed=[{...entry(),note:'Terkoreksi'}];assert.equal(obs.save(s,changed),true);assert.deepEqual(JSON.parse(JSON.stringify(obs.load(s))),changed)});
 await check('S59-R03-invalid-symptom-rejected',()=>assert.equal(obs.validEntry({...entry(),event:'aman'}),false));
 await check('S59-R04-corrupt-observation-rejected',()=>{assert.throws(()=>obs.load(storage({pulih_swallowObservations:'{' }))) });
 // Use matching realm to satisfy plain-object guard in backup.
 const vmCtx=load('santap-backup.js');const b=vmCtx.window.SANTAP_BACKUP;const realm=x=>vm.runInContext('JSON.parse('+JSON.stringify(JSON.stringify(x))+')',vmCtx);
 await check('S59-R05-backup-version-candidate',()=>assert.equal(b.readCurrent(storage({pulih_swallowObservations:JSON.stringify([entry()])})).appVersion,'6.0-beta5.9'));
 await check('S59-R06-beta57-backup-data-compatible',()=>{b.validateData(realm(data('6.0-beta5.7',[entry()])))});
 await check('S59-R07-old-beta56-data-compatible',()=>{b.validateData(realm({format:'santap-local-data-v1',appVersion:'6.0-beta5.6',createdAt:new Date().toISOString(),records:{meals:[]}}))});
 await check('S59-R07b-beta58-data-compatible',()=>{b.validateData(realm(data('6.0-beta5.8',[entry()])))});
 await check('S59-R08-aes-gcm-roundtrip-real-webcrypto',async()=>{const d=realm(data('6.0-beta5.9',[entry('Laporan terbaru')]));const encrypted=await b.encrypt(d,'SandiUjiKuat12345678');assert.equal(JSON.parse(encrypted).format,'santap-encrypted-backup-v1');const decoded=await b.decrypt(encrypted,'SandiUjiKuat12345678');assert.equal(JSON.stringify(decoded),JSON.stringify(d))});
 await check('S59-R09-wrong-password-rejected',async()=>{const encrypted=await b.encrypt(realm(data('6.0-beta5.9',[entry()])),'SandiUjiKuat12345678');await assert.rejects(b.decrypt(encrypted,'SandiYangLain987654321'))});
 await check('S59-R10-restore-previous-category-preserved',()=>{const s=storage({pulih_meals:'[]'});b.applyRestore(s,realm(data('6.0-beta5.7',[entry()])));assert.equal(JSON.parse(s.getItem('pulih_swallowObservations')).length,1)});
 await check('S59-R11-restore-invalid-does-not-write',()=>{const s=storage({pulih_swallowObservations:JSON.stringify([entry()])});const before=JSON.stringify(s.snapshot());assert.throws(()=>b.applyRestore(s,realm(data('6.0-beta5.9',[{...entry(),note:'x'.repeat(281)}]))));assert.equal(JSON.stringify(s.snapshot()),before)});
 const report=load('santap-laporan.js').window.SANTAP_LAPORAN;
 await check('S59-R12-report-reflects-edit',()=>{const s=storage({pulih_swallowObservations:JSON.stringify([{...entry(),note:'Koreksi baru'}])});const t=report.generate(s,7).text;assert.match(t,/Koreksi baru/);assert.equal(report.generate(s,7).counts.observations,1)});
 await check('S59-R13-report-is-readonly',()=>{const s=storage({pulih_swallowObservations:JSON.stringify([entry()])});const before=JSON.stringify(s.snapshot());report.generate(s,7);assert.equal(before,JSON.stringify(s.snapshot()))});
 const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
 await check('S59-R14-PWA-cache-version-bumped',()=>assert.match(sw,/santap-shell-v6-beta5-9/));
 await check('S59-R15-PWA-cache-includes-observations',()=>assert.match(sw,/\.\/santap-observasi\.js/));
 await check('S59-R16-PWA-no-api-caching',()=>assert.match(sw,/url\.pathname\.includes\('\/api\/'\)/));
 const out={project_id:'SANTAP',version:'6.0-beta5.9',method:'Node VM isolated JavaScript and real Node WebCrypto + static service-worker contract',node:process.version,cases:results,passed:results.filter(x=>x.status==='PASS').length,total:results.length};fs.writeFileSync(path.join(root,'tests/S59_REGRESSION_RESULTS.json'),JSON.stringify(out,null,2));console.log('RESULT',out.passed,'/',out.total);process.exit(out.passed===out.total?0:1);
})().catch(e=>{console.error(e);process.exit(1)})
