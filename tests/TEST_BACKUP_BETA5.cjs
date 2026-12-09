/* Focused tests authored for beta3. No network, files only synthetic fixtures. */
const fs=require('node:fs'),vm=require('node:vm'),{webcrypto}=require('node:crypto'),assert=require('node:assert/strict'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'../santap-backup.js'),'utf8');
const ctx=vm.createContext({crypto:webcrypto,TextEncoder,TextDecoder,Uint8Array,Date,Error,window:{},document:{getElementById(){return null}},btoa,atob,console});
vm.runInContext(src,ctx,{filename:'santap-backup.js'});
const app=ctx.window.SANTAP_BACKUP, results=[];
function check(id,ok,detail=''){results.push({id,status:ok?'PASS':'FAIL',detail});if(!ok)console.error('FAIL',id,detail)}
function parseObj(json){ctx.fixture=json;return vm.runInContext('JSON.parse(fixture)',ctx)}
const base=parseObj(JSON.stringify({format:'santap-local-data-v1',appVersion:'6.0-beta3',createdAt:'2026-12-09T00:00:00Z',records:{rx:{oralStatus:'oral',lv:'4',cair:'2',by:'Penguji sintetis',date:'2026-12-08',menu:'Bubur halus',naLim:'',alg:''},weight:[{d:'2026-12-08',kg:62.5}],drink:[{d:'2026-12-08',ml:125}],meals:[{d:'2026-12-08',t:'Pagi',s:20,n:'uji sintetis'}],warfarin:false,vals:{lila:'28'}}}));
const mem=(seed={},failKey=null)=>{let data={...seed},failed=false;return {getItem:k=>Object.hasOwn(data,k)?data[k]:null,setItem:(k,v)=>{if(k===failKey&&!failed){failed=true;throw Error('simulated quota')}data[k]=String(v)},removeItem:k=>{delete data[k]},dump:()=>({...data})}};
(async()=>{
 const encrypted=await app.encrypt(base,'kunci-pengujian-kuat-123');
 check('CRYPT-01',!encrypted.includes('Bubur halus')&&!encrypted.includes('62.5'),'ciphertext hides synthetic values');
 const decrypted=await app.decrypt(encrypted,'kunci-pengujian-kuat-123');
 check('CRYPT-02',JSON.stringify(decrypted.records)===JSON.stringify(base.records),'real AES-GCM/PBKDF2 roundtrip');
 let fail=false;try{await app.decrypt(encrypted,'kata-sandi-yang-salah-123')}catch(e){fail=/salah|berubah/.test(e.message)}
 check('CRYPT-03',fail,'reject wrong passphrase');
 const envelope=JSON.parse(encrypted),tampered={...envelope};tampered.ciphertext=tampered.ciphertext.slice(0,-5)+(tampered.ciphertext.at(-5)==='A'?'B':'A')+tampered.ciphertext.slice(-4);
 fail=false;try{await app.decrypt(JSON.stringify(tampered),'kunci-pengujian-kuat-123')}catch(e){fail=true}
 check('CRYPT-04',fail,'tamper detect');
 fail=false;try{await app.encrypt(base,'short')}catch(e){fail=/minimal/.test(e.message)}
 check('CRYPT-05',fail,'minimum password');
 const store=mem({'pulih_rx':'{"oralStatus":"old"}','other-app':'preserve'});let count=app.applyRestore(store,decrypted);
 check('RESTORE-01',count===6&&JSON.parse(store.getItem('pulih_rx')).lv==='4'&&store.getItem('other-app')==='preserve','replace owned keys, preserve other apps');
 const snapshot=store.dump(),failStore=mem(snapshot,'pulih_meals');fail=false;
 try{app.applyRestore(failStore,decrypted)}catch(e){fail=/dibatalkan/.test(e.message)}
 check('RESTORE-02',fail&&JSON.stringify(failStore.dump())===JSON.stringify(snapshot),'rollback on storage error');
 const badRx=parseObj(JSON.stringify(base));badRx.records.rx.lv='99';fail=false;try{app.validateData(badRx)}catch(e){fail=true}
 check('VALID-01',fail,'reject non-IDDSI level');
 const badWeight=parseObj(JSON.stringify(base));badWeight.records.weight[0].kg=9999;fail=false;try{app.validateData(badWeight)}catch(e){fail=true}
 check('VALID-02',fail,'reject invalid weight');
 const badSchema=parseObj(JSON.stringify(base));badSchema.records.unknownRecords=[];fail=false;try{app.validateData(badSchema)}catch(e){fail=true}
 check('VALID-03',fail,'reject unknown category');
 const proto=parseObj('{"format":"santap-local-data-v1","appVersion":"6.0-beta3","createdAt":"2026-12-09","records":{"rx":{"__proto__":{"polluted":true}}}}');fail=false;try{app.validateData(proto)}catch(e){fail=true}
 check('VALID-04',fail,'reject prototype key');
 const badProduct=parseObj(JSON.stringify(base));badProduct.records.prods=[{nm:'Uji produk',na:10,s:2,f:null}];fail=false;try{app.validateData(badProduct)}catch(e){fail=true}
 check('VALID-06',fail,'reject malformed products that would break rendering');
 const cur=mem({'pulih_rx':JSON.stringify(base.records.rx),'pulih_weight':JSON.stringify(base.records.weight),'another-local-key':'keep'}),loaded=app.readCurrent(cur);
 check('BACKUP-01',Object.keys(loaded.records).length===2&&!Object.hasOwn(loaded.records,'another-local-key'),'exports only SANTAP allowlist');
 const badStore=mem({'pulih_rx':'{broken'});fail=false;try{app.readCurrent(badStore)}catch(e){fail=true}
 check('BACKUP-02',fail,'corrupted live storage not silently exported');
 const oversize='A'.repeat(2000001);fail=false;try{await app.decrypt(oversize,'kunci-pengujian-kuat-123')}catch(e){fail=true}
 check('VALID-05',fail,'reject oversized file before crypto');
 fs.writeFileSync(path.join(__dirname,'BETA5_BACKUP_RESULTS.json'),JSON.stringify(results,null,2));
 console.log('backup unit',results.filter(x=>x.status==='PASS').length+'/'+results.length);
 process.exitCode=results.some(x=>x.status==='FAIL')?1:0;
})().catch(e=>{console.error(e);process.exitCode=1});
