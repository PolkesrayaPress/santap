/* Isolated functional tests of beta5 report. No actual patient data or network. */
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const src=fs.readFileSync(path.join(__dirname,'..','santap-laporan.js'),'utf8');
const output=[];function check(id,fn){try{fn();output.push({id,status:'PASS'});console.log(id,'PASS')}catch(e){output.push({id,status:'FAIL',message:e.message});console.log(id,'FAIL',e.message)}}
const values=new Map();const storage={getItem:k=>values.has(k)?values.get(k):null,setItem(){throw Error('READ ONLY violation')},removeItem(){throw Error('READ ONLY violation')}};
const window={};const context={window,document:{getElementById:()=>null},Date,console,Intl};vm.runInNewContext(src,context,{timeout:2500});
const api=window.SANTAP_LAPORAN;const fill=(k,v)=>values.set('pulih_'+k,JSON.stringify(v));
const end='2026-12-09';
check('REP-01',()=>{const x=api.generate(storage,7,end);assert.equal(x.start,'2026-12-03');assert.match(x.text,/Tidak ada catatan makan/);assert.match(x.text,/bukan berarti tidak minum/)});
check('REP-02',()=>{assert.equal(api.dateFrom('2026-01-01',7),'2025-12-26');assert.equal(api.dateFrom('2024-03-01',7),'2024-02-24')});
check('REP-03',()=>{fill('meals',[{d:'2026-12-02',t:'Pagi',s:100,n:''},{d:'2026-12-03',t:'Pagi',s:25,n:''},{d:'2026-12-09',t:'Malam',s:50,n:''},{d:'2026-12-10',t:'Pagi',s:0,n:''}]);let x=api.generate(storage,7,end);assert.match(x.text,/62,5% perkiraan porsi dimakan dari 2 catatan/);assert.equal(x.counts.meals,2)});
check('REP-04',()=>{fill('drink',[{d:'2026-12-02',ml:999},{d:'2026-12-04',ml:120},{d:'2026-12-04',ml:80},{d:'2026-12-10',ml:33}]);const x=api.generate(storage,7,end);assert.match(x.text,/200 ml dari 2 catatan, pada 1 hari/);assert.equal(x.counts.drinks,2)});
check('REP-05',()=>{fill('weight',[{d:'2026-12-05',kg:65.5},{d:'2026-12-02',kg:60},{d:'2026-12-09',kg:64}]);const x=api.generate(storage,7,end);assert.match(x.text,/2026-12-05: 65,5 kg/);assert.doesNotMatch(x.text,/2026-12-02: 60/);assert.doesNotMatch(x.text,/risiko malnutrisi/)});
check('REP-06',()=>{fill('oralChecks',{'2026-12-03':{before:true,after:false},'2026-12-04':{before:true,after:true},'2026-12-02':{before:true,after:true}});const x=api.generate(storage,7,end);assert.match(x.text,/sebelum makan: 2; setelah makan: 1/)});
check('REP-07',()=>{fill('rx',{oralStatus:'nil',lv:'4',cair:'2',by:'Petugas uji',date:'2026-12-01'});const x=api.generate(storage,14,end);assert.match(x.text,/Tercatat tidak diizinkan melalui mulut/);assert.match(x.text,/Penetap yang dicatat: Petugas uji/)});
check('REP-08',()=>{assert.throws(()=>api.generate(storage,15,end),/Periode/);assert.equal(api.dateOK('2026-02-29'),false);assert.equal(api.dateOK('2024-02-29'),true)});
check('REP-09',()=>{values.set('pulih_meals','{');assert.throws(()=>api.generate(storage,7,end),/tidak terbaca/);values.delete('pulih_meals')});
check('REP-10',()=>{fill('drink',[{d:'2026-12-08',ml:-200}]);assert.throws(()=>api.generate(storage,7,end),/tidak sah/);values.delete('pulih_drink')});
check('REP-11',()=>{fill('meals',[{d:'2026-12-05',t:'Malam',s:10,n:'<script>alert(1)</script>'}]);const x=api.generate(storage,7,end);assert.match(x.text,/script/);assert.equal(typeof x.text,'string');values.delete('pulih_meals')});
check('REP-12',()=>{const x=api.generate(storage,30,end);assert.match(x.text,/2026-11-10 sampai 2026-12-09/);assert.deepEqual(Object.keys(x.counts),['meals','drinks','weights'])});
check('REP-13',()=>{const x=api.generate(storage,7,end);assert.match(x.text,/Tidak ada catatan bukan berarti nilainya nol/);assert.match(x.text,/bukan diagnosis/)});
fs.writeFileSync(path.join(__dirname,'BETA5_REPORT_UNIT.json'),JSON.stringify(output,null,2));
console.log('RESULT',output.filter(x=>x.status==='PASS').length,'/',output.length);process.exitCode=output.some(x=>x.status==='FAIL')?1:0;
