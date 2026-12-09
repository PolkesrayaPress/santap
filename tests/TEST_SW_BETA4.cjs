/* SANTAP cache checks (mocked Cache API). This does not represent real HTTPS deployment. */
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const src=fs.readFileSync(path.join(__dirname,'../sw.js'),'utf8');
let handlers={},deleted=[],cacheItems=[],response=null,networkFailures=false;
const cacheMap=new Map();
const caches={open:async n=>({addAll:async xs=>{cacheItems=xs;cacheMap.set(n,{})}}),keys:async()=>['santap-shell-v6-beta1','santap-shell-v6-beta2','santap-shell-v6-beta3','santap-shell-v6-beta4'],delete:async n=>{deleted.push(n);return true},match:async key=>key==='./index.html'?{cached:true}:null};
const self={location:{origin:'https://santap.example'},addEventListener:(type,fn)=>handlers[type]=fn,skipWaiting:async()=>{},clients:{claim:async()=>{}}};
const ctx=vm.createContext({self,caches,URL,Promise,fetch:async()=>{if(networkFailures)throw Error('offline');return {online:true}}});
vm.runInContext(src,ctx,{filename:'sw.js'});
const res=[];const test=(id,passed)=>{res.push({id,status:passed?'PASS':'FAIL'});if(!passed)console.error('FAILED',id)};
(async()=>{
 let prom;handlers.install({waitUntil:x=>prom=x});await prom;
 test('SW-01',cacheItems.length===6&&cacheItems.includes('./santap-backup.js')&&cacheItems.includes('./santap-tab-guard.js')&&cacheItems.every(x=>!x.includes('api/')));
 handlers.activate({waitUntil:x=>prom=x});await prom;
 test('SW-02',deleted.includes('santap-shell-v6-beta1')&&deleted.includes('santap-shell-v6-beta2')&&deleted.includes('santap-shell-v6-beta3')&&!deleted.includes('santap-shell-v6-beta4'));
 const api={method:'GET',url:'https://santap.example/api/chat.php',mode:'cors'};let handled=false;
 handlers.fetch({request:api,respondWith:()=>{handled=true}});test('SW-03',!handled);
 const nav={method:'GET',url:'https://santap.example/index.html',mode:'navigate'};networkFailures=true;let reply;
 handlers.fetch({request:nav,respondWith:p=>{reply=p}});const answer=await reply;
 test('SW-04',answer.cached===true);
 fs.writeFileSync(path.join(__dirname,'BETA4_SW_RESULTS.json'),JSON.stringify(res,null,2));
 console.log('SW',res.filter(x=>x.status==='PASS').length+'/'+res.length);process.exitCode=res.some(x=>x.status==='FAIL')?1:0;
})().catch(e=>{console.error(e);process.exitCode=1});
