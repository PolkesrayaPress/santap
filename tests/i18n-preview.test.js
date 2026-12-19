import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {loadLanguage,saveLanguage,translate,localizeInterface,localizeTree,LOCALE_KEY} from '../i18n.js';
import {PUBLIC_MENUS,PROFESSIONAL_MENUS} from '../nutrition-tools.js';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const html=read('index.html'),app=read('app.js'),sw=read('sw.js'),css=read('style.css');
test('I18N-01 default ID, English persistence and inaccessible storage fallback',()=>{
 const map=new Map(),storage={getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)};
 assert.equal(loadLanguage(storage),'id');assert.equal(saveLanguage(storage,'en'),'en');assert.equal(map.get(LOCALE_KEY),'en');assert.equal(loadLanguage(storage),'en');assert.equal(saveLanguage(storage,'fr'),'id');
 const broken={getItem(){throw Error('blocked')},setItem(){throw Error('blocked')}};
 assert.equal(loadLanguage(broken),'id');assert.equal(saveLanguage(broken,'en'),'en');
});
test('I18N-02 every public/pro menu title and description translated without modifying canonical data',()=>{
 for(const [route,title,desc] of [...PUBLIC_MENUS,...PROFESSIONAL_MENUS]){assert.notEqual(translate('en',title),title,route);assert.notEqual(translate('en',desc),desc,route);assert.equal(translate('id',title),title)}
 assert.equal(translate('en','Natrium 380 mg',{home:false}),'Natrium 380 mg');
});
test('I18N-03 numeric display only: no scale/rounding or unknown-as-zero conversion',()=>{
 for(const [original,english] of [['1.250,75 mg','1,250.75 mg'],['380 mg','380 mg'],['/ 2.000 mg','/ 2,000 mg'],['Belum diketahui','Unknown'],['1.248 data bawaan. Siap dicari.','1,248 built-in records. Ready to search.']]){
  assert.equal(translate('en',original,{home:true}),english);
  assert.equal(translate('id',original,{home:true}),original);
 }
 assert.equal(translate('en','23,5% dari acuan umum harian dewasa berdasarkan angka yang tercatat. Ada 1 catatan yang belum diketahui angkanya. Catatan belum tentu lengkap.',{home:true}),'23.5% of the general daily adult reference, based on recorded amounts. 1 record has an unknown value. Records may be incomplete.');
});
function fixture(){
 const doc={documentElement:{lang:'id'},title:'',createTreeWalker(root){let i=0;return {nextNode:()=>root.nodes[i++]||null}}};
 const element=(texts=[],attributes={},exclude=false)=>{
  const map=new Map(Object.entries(attributes));
  const el={ownerDocument:doc,nodes:[],children:[],data:{},lang:'id',value:'unchanged',hidden:false,closest(){return exclude?this:null},querySelectorAll(){return this.children},hasAttribute:k=>map.has(k),getAttribute:k=>map.get(k),setAttribute:(k,v)=>map.set(k,v)};
  el.nodes=texts.map(nodeValue=>({nodeValue,parentElement:el}));return el;
 };
 const header=element(['Mode penggunaan','Mode gelap','Masyarakat']),sidebar=element(['Mau melakukan apa?','Periksa makanan']),footer=element(['Gratis · Tanpa akun','Dikembangkan oleh:']),skip=element(['Lewati ke konten']);
 const view=element(['Saring Sebelum','Memilih','380 mg']),note=element(),control=element(),meta={content:''};
 const input=element(['Natrium 380 mg']);input.value='380';const field=element(['Periksa makanan'],{},true);view.nodes.push(field.nodes[0]);
 const image=element([],{alt:'Logo SARING'});header.children.push(image);
 const map={'.skip':skip,'.topbar':header,'.sidebar':sidebar,'.site-footer':footer,'meta[name="description"]':meta,language:control,'lang-id':element(),'lang-en':element(),view,'language-scope':note};
 doc.querySelector=s=>map[s];doc.getElementById=s=>map[s];
 return {doc,header,sidebar,footer,skip,view,note,control,input,field,image};
}
test('I18N-04 ID→EN→ID round-trip preserves nodes, values, attributes and language scope',()=>{
 const f=fixture(),node=f.header.nodes[0];localizeInterface(f.doc,'en','home');
 assert.equal(node.nodeValue,'User mode');assert.equal(f.sidebar.nodes[1].nodeValue,'Check food');assert.equal(f.image.getAttribute('alt'),'SARING logo');assert.equal(f.view.nodes[0].nodeValue,'Check Before');assert.equal(f.field.nodes[0].nodeValue,'Periksa makanan');assert.equal(f.doc.documentElement.lang,'en');assert.equal(f.view.lang,'en');assert.equal(f.note.hidden,true);assert.equal(f.doc.getElementById('lang-en').getAttribute('aria-pressed'),'true');
 localizeInterface(f.doc,'id','home');assert.equal(f.header.nodes[0],node);assert.equal(node.nodeValue,'Mode penggunaan');assert.equal(f.image.getAttribute('alt'),'Logo SARING');assert.equal(f.view.nodes[0].nodeValue,'Saring Sebelum');assert.equal(f.doc.getElementById('lang-en').getAttribute('aria-pressed'),'false');
});
test('I18N-05 untranslated tool remains Indonesian and preserves form data/active OCR',()=>{
 const f=fixture();f.view.nodes=f.input.nodes;f.view.value='380';const node=f.view.nodes[0];
 localizeInterface(f.doc,'en','vision');assert.equal(f.view.lang,'id');assert.equal(f.note.hidden,false);assert.equal(f.view.nodes[0],node);assert.equal(node.nodeValue,'Natrium 380 mg');assert.equal(f.view.value,'380');
 localizeInterface(f.doc,'id','vision');assert.equal(f.note.hidden,true);assert.equal(f.view.value,'380');
 const handler=app.match(/const chooseLanguage=next=>(.*?)\};/);assert.ok(handler);assert.doesNotMatch(handler[1],/go\(|location\.|abort\(|innerHTML|save\(/);
});
test('I18N-06 theme change and dynamically replaced nav text retain active locale and reversible translations',()=>{
 const f=fixture();localizeInterface(f.doc,'en','home');
 f.header.nodes[1].nodeValue='Mode terang';localizeInterface(f.doc,'en','home');assert.equal(f.header.nodes[1].nodeValue,'Light mode');
 f.sidebar.nodes[1].nodeValue='Evaluasi edukasi';localizeInterface(f.doc,'en','home');assert.equal(f.sidebar.nodes[1].nodeValue,'Education assessment');
 localizeInterface(f.doc,'id','home');assert.equal(f.header.nodes[1].nodeValue,'Mode terang');assert.equal(f.sidebar.nodes[1].nodeValue,'Evaluasi edukasi');
});
test('I18N-07 adjacent controls and existing theme, default ID, explicit preview, PWA cache paths',()=>{
 assert.match(html,/<div class="display-controls"><button id="theme"[^>]+>/);assert.match(html,/<div id="language" role="group"/);assert.match(html,/id="lang-id"[^>]+aria-pressed="true"/);assert.match(html,/id="lang-en"[^>]+aria-pressed="false"/);
 assert.match(html,/<html lang="id">/);assert.match(html,/id="language-scope"[^>]+lang="en" hidden/);assert.match(css,/\.display-controls\{display:flex/);assert.match(css,/\.display-controls button\{min-height:44px/);
 assert.match(app,/loadLanguage\(localStorage\)/);assert.match(sw,/i18n\.js\?v=1\.0\.0-rc13-design2\.7-manualai1/);assert.match(sw,/CACHE_VERSION='saring-1\.0\.0-rc13-design2\.7-manualai1'/);
});
test('I18N-08 unknown strings and official credits remain unchanged; no arbitrary translations',()=>{
 assert.equal(translate('en','Deddy Eko Heryanto, S.T. (Pranata Komputer Ahli Muda)'),'Deddy Eko Heryanto, S.T. (Pranata Komputer Ahli Muda)');
 assert.equal(translate('en','__proto__'),'__proto__');assert.equal(translate('en','Sumber pengguna'),'Sumber pengguna');
 assert.equal(translate('en','  Mode gelap  '),'  Dark mode  ');
});
