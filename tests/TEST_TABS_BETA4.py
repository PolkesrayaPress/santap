"""SANTAP beta4 cross-tab stale-edit guard; synthetic storage events, headless Chromium."""
import json,re,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
html=(ROOT/'index.html').read_text(encoding='utf-8')
html=re.sub(r'<link rel="preconnect" href="https://fonts.googleapis.com">','',html)
html=re.sub(r'<link href="https://fonts.googleapis.com/[^\"]+" rel="stylesheet">','',html)
for name in ('santap-tab-guard.js','santap-v6.js','santap-backup.js'):
 html=html.replace(f'<script src="{name}" defer></script>','<script>'+((ROOT/name).read_text(encoding='utf-8') if (ROOT/name).exists() else '')+'</script>')
html=re.sub(r"<script>if\('serviceWorker'.*?</script>",'',html,flags=re.S)
html=html.replace("const store={get(k,d)","const store=window.__testStore={get(k,d)")
INIT='''
Object.defineProperty(window,'localStorage',{configurable:true,value:(()=>{let o={};return {getItem:k=>Object.hasOwn(o,k)?o[k]:null,setItem:(k,v)=>{o[k]=String(v)},removeItem:k=>{delete o[k]},clear:()=>{o={}},dump:()=>({...o})}})()});
window.scrollTo=()=>{};
'''
results=[]
def check(id,passed,desc):
 results.append({'id':id,'status':'PASS' if passed else 'FAIL','detail':desc})
 print(id,results[-1]['status'],desc)
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-background-networking'])
 page=browser.new_page(viewport={'width':390,'height':844})
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto('about:blank');page.evaluate(INIT);page.set_content(html,wait_until='domcontentloaded')
 check('TAB-01',page.evaluate("!!window.SANTAP_TAB_GUARD&&!window.SANTAP_TAB_GUARD?.isLocked?.()") and page.locator('#tabDataWarning').is_hidden(),'guard initialized without blocking normal use')
 page.evaluate("window.dispatchEvent(new StorageEvent('storage',{key:'pulih_theme',newValue:'dark'}))")
 check('TAB-02',page.evaluate('!window.SANTAP_TAB_GUARD?.isLocked?.()') and not page.locator('#drinkAdd').is_disabled(),'theme change does not block edits')
 page.evaluate("window.dispatchEvent(new StorageEvent('storage',{key:'pulih_weight',newValue:'[1]'}))")
 page.wait_for_timeout(150)
 page.locator('#tabDataWarning').screenshot(path=str(ROOT/'tests'/'BETA4_TAB_WARNING_390.png'))
 check('TAB-03',page.evaluate('window.SANTAP_TAB_GUARD?.isLocked?.()') and page.locator('#tabDataWarning').is_visible() and page.locator('#drinkAdd').is_disabled(),'other-tab health-data change locks controls')
 check('TAB-04',page.locator('#tabDataReload').is_enabled() and page.locator('#backupRestore').is_disabled() and page.locator('#saveLv').is_disabled(),'reload remains available, sensitive actions blocked')
 page.evaluate("localStorage.setItem('pulih_weight','[1]')")
 try:
  out=page.evaluate("window.__testStore.set('weight',[{d:'2026-12-09',kg:70}])")
 except Exception:
  out='error'
 check('TAB-05',out is False and page.evaluate("localStorage.getItem('pulih_weight')")=='[1]','old inline save refuses to overwrite new records')
 try:
  out2=page.evaluate("SANTAP_BACKUP.applyRestore(localStorage,{format:'santap-local-data-v1',appVersion:'6.0-beta3',createdAt:'2026-12-09',records:{weight:[{d:'2026-12-09',kg:66}]}})")
 except Exception:
  out2='blocked'
 check('TAB-06',out2=='blocked' and page.evaluate("localStorage.getItem('pulih_weight')")=='[1]','restore rejects stale-tab overwrite')
 page.evaluate("{const div=document.createElement('div');div.innerHTML='<input id=lateInput><button id=lateButton>late</button>';document.querySelector('main').append(div)}")
 page.wait_for_timeout(150)
 check('TAB-07',page.locator('#lateInput').evaluate('(el)=>el.readOnly') and page.locator('#lateButton').is_disabled(),'new dynamic controls remain locked without hiding text')
 check('TAB-10',page.locator('#visitQ').evaluate('(el)=>el.readOnly&&!el.disabled'),'existing text fields remain readable/selectable for copy')
 check('TAB-08',not errors,errors or 'no runtime exceptions')
 # fresh context: storage.clear should count as cross-tab data loss
 other=browser.new_page();other.goto('about:blank');other.evaluate(INIT);other.set_content(html,wait_until='domcontentloaded')
 other.evaluate("window.dispatchEvent(new StorageEvent('storage',{key:null}))")
 check('TAB-09',other.evaluate('window.SANTAP_TAB_GUARD?.isLocked?.()'),'external localStorage clear triggers lock')
 other.close();browser.close()
(ROOT/'tests'/'BETA4_TAB_RESULTS.json').write_text(json.dumps(results,indent=2,ensure_ascii=False))
print('TOTAL',sum(x['status']=='PASS' for x in results),'/',len(results))
sys.exit(0 if all(x['status']=='PASS' for x in results) else 1)
