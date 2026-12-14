/* Targeted synthetic storage-event tests for v6.0-beta5.7 new observation key. */
const {readFileSync,writeFileSync}=require('node:fs');const path=require('node:path');const vm=require('node:vm');const assert=require('node:assert/strict');
const listeners={};const storage={};let warn=false;
const w={addEventListener:(k,fn)=>listeners[k]=fn};const d={getElementById:k=>k==='tabDataWarning'?{hidden:true,focus:()=>{warn=true}}:null,querySelectorAll:()=>[]};
const ctx=vm.createContext({window:w,document:d,localStorage:storage});vm.runInContext(readFileSync(path.resolve(__dirname,'../santap-tab-guard.js'),'utf8'),ctx,{timeout:1000});
const passed=[];try{listeners.storage({key:'pulih_theme',storageArea:storage});assert.equal(w.SANTAP_TAB_GUARD.isLocked(),false);passed.push('TAB-01-theme-does-not-lock')}catch(e){console.error(e);process.exit(1)}
try{listeners.storage({key:'pulih_swallowObservations',storageArea:storage});assert.equal(w.SANTAP_TAB_GUARD.isLocked(),true);assert.equal(warn,true);passed.push('TAB-02-new-observation-locks-other-tab')}catch(e){console.error(e);process.exit(1)}
writeFileSync(path.resolve(__dirname,'S57_TAB_RESULTS.json'),JSON.stringify({project_id:'SANTAP',candidate:'6.0-beta5.7',method:'Node VM synthetic storage-event injection',passed},null,2));console.log('PASS',passed.join(' | '));
