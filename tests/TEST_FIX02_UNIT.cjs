const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const f=process.argv[2];const s=fs.readFileSync(f,'utf8');const start=s.indexOf('const LVL=');const end=s.indexOf('let prods=store.get',start);assert(start>0 && end>start);const c={};vm.runInNewContext(s.slice(start,end)+';this.__get=nutriLevel;',c,{timeout:2000});
const g=(o={})=>Object.assign({vol:100,S:5,Na:10,F:1,milk:false,lacMode:'unknown',lac:NaN},o);
const cases=[
 ['REG-01 unknown lactose must block',()=>assert.match(c.__get(g(),'none').err,/laktosa/i)],
 ['REG-02 verified no lactose sugar B',()=>assert.equal(c.__get(g({lacMode:'none'}),'none').L,1)],
 ['REG-03 verified lactose subtracts sugar',()=>assert.equal(c.__get(g({S:5,lacMode:'known',lac:5,Na:0,F:0}),'none').L,0)],
 ['REG-04 lactose greater than total fails',()=>assert.match(c.__get(g({lacMode:'known',lac:6}),'none').err,/laktosa|gula/i)],
 ['REG-05 negative lactose fails',()=>assert.ok(c.__get(g({lacMode:'known',lac:-2}),'none').err)],
 ['REG-06 lactose amount missing fails',()=>assert.ok(c.__get(g({lacMode:'known',lac:NaN}),'none').err)],
 ['REG-07 missing sugar fails',()=>assert.ok(c.__get(g({lacMode:'none',S:NaN}),'none').err)],
 ['REG-08 no ready-to-drink volume fails',()=>assert.ok(c.__get(g({lacMode:'none',vol:NaN}),'none').err)],
 ['REG-09 high sodium gets D',()=>assert.equal(c.__get(g({lacMode:'none',Na:520}),'none').L,3)],
 ['REG-10 artificial sweetener min C',()=>assert.equal(c.__get(g({lacMode:'none',S:0,Na:0,F:0}),'art').L,2)],
 ['REG-11 natural sweetener min B',()=>assert.equal(c.__get(g({lacMode:'none',S:0,Na:0,F:0}),'nat').L,1)],
 ['REG-12 unknown sweetener disallows low grade',()=>assert.match(c.__get(g({lacMode:'none',S:0,Na:0,F:0}),'unk').err,/pemanis/i)],
 ['REG-13 milk fat exception',()=>assert.equal(c.__get(g({lacMode:'known',lac:5,S:5,Na:0,milk:true,F:NaN}),'none').L,0)],
 ['REG-14 boundaries A/B',()=>{assert.equal(c.__get(g({lacMode:'none',S:0.5,Na:0,F:0}),'none').L,0);assert.equal(c.__get(g({lacMode:'none',S:0.501,Na:0,F:0}),'none').L,1)}],
 ['REG-15 unchanged original sugar for portion',()=>{const r=c.__get(g({lacMode:'known',lac:3,S:5}),'none');assert.equal(r.out.S[0],2)}],
];
let passed=0;const results=[];for(const [n,fn] of cases){try{fn();passed++;results.push({name:n,status:'PASS'})}catch(e){results.push({name:n,status:'FAIL',error:String(e.message).slice(0,140)})}};
const result={candidate:f,passed,failed:results.length-passed,results};console.log(JSON.stringify(result,null,2));process.exitCode=results.length-passed?1:0;
