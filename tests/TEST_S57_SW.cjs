/* SANTAP v6.0-beta5.7: synthetic service worker handler tests. */
'use strict';
const assert=require('node:assert/strict'), fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const sw=fs.readFileSync(path.resolve(__dirname,'../sw.js'),'utf8');
const listeners={};const list=['santap-shell-v6-beta5-6','unrelated-app-cache'];let saved=null,deletions=[];
const cache={addAll:async xs=>{saved=xs},match:async request=>null};
const caches={open:async()=>cache,keys:async()=>list,delete:async key=>{deletions.push(key);return true},match:async()=>null};
const handlers=[];
const sandbox={self:{location:{origin:'https://santap.test'},addEventListener:(name,fn)=>listeners[name]=fn,skipWaiting:()=>Promise.resolve(),clients:{claim:()=>Promise.resolve()}},caches,fetch:async()=>({ok:true,source:'network'}),URL,Promise,console};
vm.runInNewContext(sw,sandbox,{timeout:1000});
const passed=[];const fail=[];
async function check(id,fn){try{await fn();passed.push(id);console.log('PASS',id)}catch(e){fail.push({id,error:e.message});console.log('FAIL',id,e.message)}}
(async()=>{
await check('SW57-1-all-handlers',()=>assert.deepEqual(Object.keys(listeners).sort(),['activate','fetch','install']));
await check('SW57-2-caches-new-asset',async()=>{let work;listeners.install({waitUntil:p=>work=p});await work;assert.ok(saved.includes('./santap-observasi.js'));assert.ok(saved.includes('./santap-laporan.js'));assert.ok(!saved.some(x=>x.includes('.php')))});
await check('SW57-3-deletes-only-old-santap-cache',async()=>{let work;listeners.activate({waitUntil:p=>work=p});await work;assert.deepEqual(deletions,['santap-shell-v6-beta5-6'])});
await check('SW57-4-api-not-cached',()=>{let called=false;listeners.fetch({request:{method:'GET',url:'https://santap.test/api/chat.php',mode:'cors'},respondWith:()=>called=true});assert.equal(called,false)});
await check('SW57-5-foreign-origin-not-intercepted',()=>{let called=false;listeners.fetch({request:{method:'GET',url:'https://example.test/data',mode:'cors'},respondWith:()=>called=true});assert.equal(called,false)});
await check('SW57-6-new-asset-request-intercepted',async()=>{let work;listeners.fetch({request:{method:'GET',url:'https://santap.test/santap-observasi.js',mode:'cors'},respondWith:p=>work=p});assert.ok(work);await work});
await check('SW57-7-post-not-intercepted',()=>{let called=false;listeners.fetch({request:{method:'POST',url:'https://santap.test/index.html',mode:'navigate'},respondWith:()=>called=true});assert.equal(called,false)});
const report={project_id:'SANTAP',candidate:'v6.0-beta5.7',method:'Self-authored Node VM service worker mocks, no actual HTTPS origin/offline',passed,fail};fs.writeFileSync(path.resolve(__dirname,'S57_SW_RESULTS.json'),JSON.stringify(report,null,2));console.log('RESULT',passed.length,'/',passed.length+fail.length);if(fail.length)process.exit(1)
})().catch(e=>{console.error(e);process.exit(1)});
