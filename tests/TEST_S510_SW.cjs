'use strict';
// Authored SW simulation, not real HTTPS/offline proof.
const {readFileSync,writeFileSync}=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const sw=readFileSync(path.resolve(__dirname,'../sw.js'),'utf8'),handlers={};let installed=[],removed=[],networkCalls=0;const saved=['santap-shell-v6-beta5-9','unrelated-cache'];
const cache={addAll:async a=>installed=a,match:async()=>null};const caches={open:async()=>cache,keys:async()=>saved,delete:async s=>{removed.push(s);return true},match:async()=>null};
const ctx={self:{location:{origin:'https://santap.test'},addEventListener:(e,cb)=>handlers[e]=cb,skipWaiting:async()=>{},clients:{claim:async()=>{}}},caches,fetch:async()=>{networkCalls++;return {ok:true}},URL,Promise,console};vm.runInNewContext(sw,ctx,{timeout:1000});
const tests=[];async function check(id,fn){try{await fn();tests.push({id,status:'PASS'});console.log('PASS',id)}catch(e){tests.push({id,status:'FAIL',error:String(e)});console.log('FAIL',id,String(e))}}
(async()=>{
await check('S510-SW01-lifecycle-registered',()=>assert.deepEqual(Object.keys(handlers).sort(),['activate','fetch','install']));
await check('S510-SW02-cache-static-shell',async()=>{let q;handlers.install({waitUntil:p=>q=p});await q;assert.ok(installed.includes('./santap-observasi.js'));assert.ok(installed.includes('./santap-laporan.js'));assert.ok(!installed.some(x=>x.endsWith('.php')))});
await check('S510-SW03-clears-prior-shell-only',async()=>{let q;handlers.activate({waitUntil:p=>q=p});await q;assert.deepEqual(removed,['santap-shell-v6-beta5-9'])});
await check('S510-SW04-no-AI-api-caching',()=>{let intercepted=false;handlers.fetch({request:{method:'GET',url:'https://santap.test/api/chat.php',mode:'cors'},respondWith:()=>intercepted=true});assert.equal(intercepted,false)});
await check('S510-SW05-does-not-intercept-foreign',()=>{let intercepted=false;handlers.fetch({request:{method:'GET',url:'https://other.test/private',mode:'cors'},respondWith:()=>intercepted=true});assert.equal(intercepted,false)});
await check('S510-SW06-GET-asset-intercepted',async()=>{let q;handlers.fetch({request:{method:'GET',url:'https://santap.test/santap-observasi.js',mode:'cors'},respondWith:p=>q=p});assert.ok(q);await q});
await check('S510-SW07-POST-not-intercepted',()=>{let intercepted=false;handlers.fetch({request:{method:'POST',url:'https://santap.test/index.html',mode:'navigate'},respondWith:()=>intercepted=true});assert.equal(intercepted,false)});
const out={project_id:'SANTAP',version:'6.0-beta5.10',environment:'Node VM mock service worker, HTTPS NOT RUN',cases:tests,passed:tests.filter(x=>x.status==='PASS').length,total:tests.length};writeFileSync(path.resolve(__dirname,'S510_SW_RESULTS.json'),JSON.stringify(out,null,2));console.log('RESULT',out.passed,'/',out.total);process.exit(out.passed===out.total?0:1)
})().catch(e=>{console.error(e);process.exit(1)});
