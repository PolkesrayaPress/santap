"""Synthetic UI regression on about:blank with isolated localStorage and a mock crypto adapter.
Actual cryptography is tested separately in TEST_BACKUP_BETA3.cjs, not by this UI adapter.
"""
import json,re,tempfile,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
html=(ROOT/'index.html').read_text()
html=re.sub(r'<link rel="preconnect" href="https://fonts.googleapis.com">','',html)
html=re.sub(r'<link href="https://fonts.googleapis.com/[^\"]+" rel="stylesheet">','',html)
html=html.replace('<script src="santap-tab-guard.js" defer></script>','<script>'+ (ROOT/'santap-tab-guard.js').read_text()+'</script>')
html=html.replace('<script src="santap-v6.js" defer></script>','<script>'+ (ROOT/'santap-v6.js').read_text()+'</script>')
html=html.replace('<script src="santap-backup.js" defer></script>','<script>'+(ROOT/'santap-backup.js').read_text()+'</script>')
html=re.sub(r"<script>if\('serviceWorker'.*?</script>",'',html,flags=re.S)
INIT='''
Object.defineProperty(window,'localStorage',{configurable:true,value:(()=>{let o={};return {getItem:k=>Object.prototype.hasOwnProperty.call(o,k)?o[k]:null,setItem:(k,v)=>{o[k]=String(v)},removeItem:k=>{delete o[k]},clear:()=>{o={}},key:i=>Object.keys(o)[i]??null,get length(){return Object.keys(o).length},dump:()=>({...o})}})()});
// UI adapter only: actual AES/PBKDF2 is tested in Node WebCrypto independently.
const adapter={importKey:async (_format,bytes)=>Array.from(new Uint8Array(bytes)),deriveKey:async (cfg,k)=>k,encrypt:async (cfg,k,data)=>new Uint8Array(data).map(n=>(n+1)%256).buffer,decrypt:async (cfg,k,data)=>new Uint8Array(data).map(n=>(n+255)%256).buffer};
Object.defineProperty(window.crypto,'subtle',{configurable:true,value:adapter});window.scrollTo=()=>{};
'''
results=[]
def check(t,ok,info=''):
 results.append({'id':t,'status':'PASS' if ok else 'FAIL','detail':str(info)[:180]});print(t,'PASS' if ok else 'FAIL',str(info)[:100])
def input_value(page,id,v):
 page.evaluate('([id,v])=>{const e=document.getElementById(id);e.value=v;e.dispatchEvent(new Event("input",{bubbles:true}));e.dispatchEvent(new Event("change",{bubbles:true}));}',[id,v])
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-background-networking'])
 page=browser.new_page(viewport={'width':390,'height':844},accept_downloads=True)
 errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto('about:blank');page.evaluate(INIT);page.set_content(html,wait_until='domcontentloaded',timeout=25000)
 page.wait_for_timeout(100)
 page.evaluate("location.hash='#ringkas'");page.wait_for_timeout(100)
 check('UI-01',page.locator('#backupCard').count()==1 and page.locator('#backupDownload').is_enabled(),'backup UI available')
 check('UI-02','PLP Ahli Muda' in page.locator('footer').inner_text() and not page.locator('select#role').count(),'developer credit unchanged')
 check('UI-03',page.locator('.chapter-grid a').count()==7,'7 chapters available')
 check('UI-04',page.locator('#backupReload').is_hidden(),'reload button initially hidden')
 page.locator('#backupCard').screenshot(path=str(ROOT/'tests'/'BETA4_BACKUP_390.png'))
 page.evaluate('localStorage.setItem("pulih_weight",JSON.stringify([{d:"2026-12-08",kg:68.5}]))')
 input_value(page,'backupPass','sandi-pengujian-123456')
 with page.expect_download(timeout=10000) as download_info:page.locator('#backupDownload').click()
 download=download_info.value
 with tempfile.TemporaryDirectory() as td:
  file_path=Path(td)/download.suggested_filename;download.save_as(file_path)
  file_text=file_path.read_text()
  check('UI-05',download.suggested_filename.endswith('.santap') and 'ciphertext' in file_text and '68.5' not in file_text,'exported mock-encrypted blob with proper extension')
  check('UI-06',page.locator('#backupPass').input_value()=='' and 'berhasil' in page.locator('#backupStatus').inner_text().lower(),'no password retained in input')
  page.evaluate('localStorage.setItem("pulih_weight",JSON.stringify([{d:"2026-12-09",kg:99.9}]))')
  page.locator('#backupFile').set_input_files(str(file_path))
  input_value(page,'backupPass','sandi-pengujian-123456')
  page.locator('#backupRestore').click()
  check('UI-07','centang' in page.locator('#backupStatus').inner_text().lower() and '99.9' in page.evaluate('localStorage.getItem("pulih_weight")'),'unchecked import blocks overwrite')
  page.locator('#backupConfirm').check();page.once('dialog',lambda dialog:dialog.dismiss());page.locator('#backupRestore').click()
  page.wait_for_timeout(100)
  check('UI-08','dibatalkan' in page.locator('#backupStatus').inner_text().lower() and '99.9' in page.evaluate('localStorage.getItem("pulih_weight")'),'cancelled confirmation preserves data')
  page.locator('#backupFile').set_input_files(str(file_path));input_value(page,'backupPass','sandi-pengujian-123456');page.locator('#backupConfirm').check()
  page.once('dialog',lambda dialog:dialog.accept());page.locator('#backupRestore').click()
  page.wait_for_timeout(200)
  check('UI-09','68.5' in page.evaluate('localStorage.getItem("pulih_weight")') and page.locator('#backupReload').is_visible() and page.locator('#drinkAdd').is_disabled(),'confirmed restore replaces data and requires reload')
 check('UI-10',not errors,errors)
 # regression: safety controls should remain present and food/fluid have distinct gates
 check('REG-01',page.locator('#drinkAdd').count()==1 and page.locator('#planAdd').count()==1,'P1 and menu controls preserved')
 check('REG-02',page.locator('#visitAdd').count()==1 and page.locator('#classCheck').count()==1,'P5 and P7 controls preserved')
 check('UI-11',page.locator('body').evaluate('(e)=>e.scrollWidth<=window.innerWidth'),'390px no horizontal overflow')
 # Fresh isolated page for existing food and fluid guards, no imported data.
 p2=browser.new_page(viewport={'width':1440,'height':900})
 old_errors=[];p2.on('pageerror',lambda e:old_errors.append(str(e)))
 p2.goto('about:blank');p2.evaluate(INIT);p2.set_content(html,wait_until='domcontentloaded',timeout=25000)
 def set_rx(food,fluid,oral='oral'):
  for name,value in [('oralStatus',oral),('lv',food),('cair',fluid),('lvBy','Petugas uji sintetis'),('lvDate','2026-10-15'),('menu','Bubur halus')]:input_value(p2,name,value)
  p2.locator('#saveLv').evaluate('(e)=>e.click()')
 set_rx('4','')
 input_value(p2,'drinkDate','2026-10-15');input_value(p2,'drinkMl','100');p2.locator('#drinkAdd').evaluate('(e)=>e.click()')
 check('REG-03',not p2.evaluate('localStorage.getItem("pulih_drink")') and 'level' in p2.locator('#drinkMsg').inner_text().lower(),'blocked fluid without liquid level')
 set_rx('','2')
 check('REG-04',p2.locator('#planAdd').is_disabled(),'blocked menu without food level')
 set_rx('4','2')
 input_value(p2,'drinkMl','100');p2.locator('#drinkAdd').evaluate('(e)=>e.click()')
 check('REG-05',len(p2.evaluate('JSON.parse(localStorage.getItem("pulih_drink")||"[]")'))==1,'allowed prescribed drink')
 set_rx('4','2','nil')
 input_value(p2,'drinkMl','100');p2.locator('#drinkAdd').evaluate('(e)=>e.click()')
 check('REG-06',len(p2.evaluate('JSON.parse(localStorage.getItem("pulih_drink")||"[]")'))==1 and p2.locator('#planAdd').is_disabled(),'NPO blocks new food and drinks')
 check('REG-07',not old_errors,old_errors)
 check('UI-12',p2.locator('body').evaluate('(e)=>e.scrollWidth<=window.innerWidth'),'1440px no horizontal overflow')
 p2.close()
 browser.close()
(ROOT/'tests'/'BETA4_BROWSER_RESULTS.json').write_text(json.dumps(results,indent=2,ensure_ascii=False))
print('BROWSER',sum(x['status']=='PASS' for x in results),'/',len(results))
sys.exit(0 if all(x['status']=='PASS' for x in results) else 1)
