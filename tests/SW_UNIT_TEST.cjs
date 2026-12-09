/* Lightweight service worker unit harness. Does not validate HTTPS deployment/offline browser. */
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const src=fs.readFileSync(require('node:path').join(__dirname,'..','sw.js'),'utf8');
const events={};const seen={shell:[],removed:[],handled:[],calls:[]};
let offline=true;
const cache={addAll:async files=>{seen.shell=files.slice()},match:async key=>key==='./index.html'?'OFFLINE_SHELL':undefined};
const caches={open:async key=>{seen.cacheName=key;return cache;},keys:async()=>['santap-shell-v6-beta1','other-cache'],delete:async key=>{seen.removed.push(key);return true},match:async key=>cache.match(key)};
const context={self:{location:{origin:'https://example.test'},clients:{claim:async()=>{}},skipWaiting:async()=>{},addEventListener:(event,cb)=>events[event]=cb},URL,Promise,caches,fetch:async req=>{seen.calls.push(req.url);if(offline)throw Error('simulated no connectivity');return 'NETWORK';}};
vm.runInNewContext(src,context,{timeout:2000});
async function main(){
 let p;await events.install({waitUntil:x=>p=x});await p;
 assert.equal(seen.cacheName,'santap-shell-v6-beta2');
 assert.deepEqual(Array.from(seen.shell),['./index.html','./santap-v6.js','./manifest.webmanifest','./icon.svg']);
 console.log('SW01 PASS shell only, no patient records');
 await events.activate({waitUntil:x=>p=x});await p;
 assert.equal(seen.removed.length,1);assert.equal(seen.removed[0],'santap-shell-v6-beta1');
 console.log('SW02 PASS clears older shell cache');
 function mkReq(url,mode='same-origin',method='GET'){return{url,mode,method}}
 let handled=null;events.fetch({request:mkReq('https://example.test/api/label.php'),respondWith:x=>handled=x});assert.equal(handled,null);
 events.fetch({request:mkReq('https://example.test/santap/index.html','navigate','POST'),respondWith:x=>handled=x});assert.equal(handled,null);
 console.log('SW03 PASS API and non-GET never intercepted');
 handled=null;events.fetch({request:mkReq('https://example.test/santap/index.html','navigate'),respondWith:x=>handled=x});assert.equal(await handled,'OFFLINE_SHELL');
 console.log('SW04 PASS mock network failure falls back to cached shell');
}
main().catch(e=>{console.error(e);process.exitCode=1});
