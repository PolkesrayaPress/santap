/* FIX-05 report: current prescription must never be represented as the prescription for earlier dates. */
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','santap-laporan.js'),'utf8');
const kv=new Map(),storage={getItem:k=>kv.get(k)??null,setItem:()=>{throw Error('Report must be read-only')}};
const window={};vm.runInNewContext(src,{window,document:{getElementById:()=>null},Date,Intl,console},{timeout:2500});
let fails=0;
function ck(id,fn){try{fn();console.log('PASS',id)}catch(e){fails++;console.log('FAIL',id,e.message)}}
kv.set('pulih_rx',JSON.stringify({oralStatus:'oral',lv:'5',cair:'2',by:'Tenaga kesehatan sintetis',date:'2026-12-09'}));
kv.set('pulih_meals',JSON.stringify([{d:'2026-11-30',t:'Pagi',s:20,n:'Catatan sintetis'}]));
const report=window.SANTAP_LAPORAN.generate(storage,14,'2026-12-10').text;
ck('RX-01 current status explicitly stated',()=>assert.match(report,/RENCANA YANG TERCATAT SAAT LAPORAN DIBUAT/));
ck('RX-02 warns not evidence of historical diet',()=>assert.match(report,/tidak membuktikan.*berlaku.*seluruh periode/i));
ck('RX-03 meal date remains in report',()=>assert.match(report,/2026-11-30/));
ck('RX-04 no write to storage',()=>assert.equal(kv.size,2));
process.exitCode=fails?1:0;
