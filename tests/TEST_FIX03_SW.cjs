/* Safe simulated Cache API verification: no real service-worker registration. */
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const code=fs.readFileSync(path.join(__dirname,'..','sw.js'),'utf8');
const checks=[];const events={};let shell=[],deleted=[],handled=null,fetchCalls=[];
const cache={addAll:async paths=>{shell=[...paths]},match:async key=>String(key).includes('index.html')?'OFFLINE':undefined};
const caches={open:async name=>{assert.equal(name,'santap-shell-v6-beta5-5');return cache},keys:async()=>['santap-shell-v6-beta5-1','other-cache'],delete:async name=>{deleted.push(name);return true},match:cache.match};
const context={self:{location:{origin:'https://santap.example.test'},clients:{claim:async()=>{}},skipWaiting:async()=>{},addEventListener:(name,cb)=>events[name]=cb},URL,Promise,caches,fetch:async req=>{fetchCalls.push(req.url);throw Error('offline')}};
vm.runInNewContext(code,context,{timeout:2000});
async function run(){const mark=(id,fn)=>{try{fn();checks.push({id,status:'PASS'});console.log(id,'PASS')}catch(e){checks.push({id,status:'FAIL',error:e.message});console.error(id,'FAIL',e.message)}};
 let wait;await events.install({waitUntil:p=>wait=p});await wait;
 mark('SW55-01',()=>{assert(shell.includes('./santap-laporan.js'));assert(shell.includes('./santap-storage-health.js'));assert(!shell.some(x=>x.includes('.php')||x.includes('patients')));});
 await events.activate({waitUntil:p=>wait=p});await wait;
 mark('SW55-02',()=>assert.deepEqual(deleted,['santap-shell-v6-beta5-1']));
 const req=(url,method='GET',mode='same-origin')=>({url,method,mode});
 events.fetch({request:req('https://santap.example.test/api/chat.php'),respondWith:x=>handled=x});
 mark('SW55-03',()=>assert.equal(handled,null));
 events.fetch({request:req('https://santap.example.test/index.html','GET','navigate'),respondWith:x=>handled=x});
 try{assert.equal(await handled,'OFFLINE');checks.push({id:'SW55-04',status:'PASS'});console.log('SW52-04 PASS')}catch(e){checks.push({id:'SW55-04',status:'FAIL',error:e.message});console.error('SW52-04 FAIL',e.message)}
 mark('SW55-05',()=>assert(shell.includes('./index.html')&&shell.includes('./santap-v6.js')));
 fs.writeFileSync(path.join(__dirname,'FIX03_SW_RESULTS.json'),JSON.stringify(checks,null,2));console.log(checks.filter(x=>x.status==='PASS').length,'/',checks.length);process.exitCode=checks.some(x=>x.status==='FAIL')?1:0;
}
run().catch(err=>{console.error(err);process.exitCode=1});
