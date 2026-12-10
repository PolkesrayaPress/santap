"""SANTAP FIX-01 focused browser behavior tests on isolated synthetic localStorage.
Not an HTTPS/PWA or clinical validation test. Run with Python Playwright Chromium.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json, sys, re
ROOT=Path(__file__).resolve().parents[1]
html=(ROOT/'index.html').read_text()
html=re.sub(r'<link[^>]*(?:fonts.googleapis.com|fonts.gstatic.com)[^>]*>', '', html)
html=html.replace('<script src="santap-storage-health.js"></script>','<script>'+ (ROOT/'santap-storage-health.js').read_text()+'</script>')
html=html.replace('<script src="santap-v6.js" defer></script>','<script>'+ (ROOT/'santap-v6.js').read_text() + '</script>')
html=html.replace('<script src="santap-tab-guard.js" defer></script>','')
html=html.replace('<script src="santap-backup.js" defer></script>','')
html=html.replace('<script src="santap-laporan.js" defer></script>','')
INIT='''Object.defineProperty(window,'localStorage',{configurable:true,value:(()=>{let o={};return {getItem:k=>Object.prototype.hasOwnProperty.call(o,k)?o[k]:null,setItem:(k,v)=>{if(window.__FAIL_STORAGE===true)throw new DOMException('Full','QuotaExceededError');o[k]=String(v)},removeItem:k=>{if(window.__FAIL_STORAGE===true)throw new DOMException('Full','QuotaExceededError');delete o[k]},dump:()=>({...o})}})()});window.scrollTo=()=>{};'''
results=[]
def check(test,flag,detail=''):
 results.append({'id':test,'status':'PASS' if flag else 'FAIL','actual':str(detail)[:240]});print(test,'PASS' if flag else 'FAIL',str(detail)[:100])
def enter(page,sel,val):
 page.locator(sel).evaluate('(el,v)=>{el.value=v;el.dispatchEvent(new Event("input",{bubbles:true}));el.dispatchEvent(new Event("change",{bubbles:true}))}',val)
def fill_json(page,d):
 enter(page,'#byoJson',json.dumps(d));page.locator('#byoFill').evaluate('(el)=>el.click()')
def data(name,na):
 return {'versi':'pulih-label-1','nama_produk':name,'jenis':'pangan_lain','basis':'per_sajian','takaran_saji':40,'volume_saji_ml':None,'energi_kkal':200 if na is not None else None,'lemak_total_g':8 if na is not None else None,'lemak_jenuh_g':3 if na is not None else None,'protein_g':4 if na is not None else None,'gula_g':5 if na is not None else None,'natrium_mg':na,'komposisi':'tepung, garam' if na is not None else None,'pernyataan_alergen':'Gandum' if na is not None else None,'tidak_terbaca':[]}
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-background-networking'])
 page=b.new_page(viewport={'width':390,'height':850});errors=[];page.on('pageerror',lambda err:errors.append(str(err)))
 page.goto('about:blank');page.evaluate(INIT);page.set_content(html,wait_until='domcontentloaded')
 fill_json(page,data('Produk pertama',430));fill_json(page,data('Produk kedua',None))
 check('FIX01-01',page.locator('#lbNa').input_value()=='' and page.locator('#lbS').input_value()=='' and page.locator('#lbE').input_value()=='',{'na':page.locator('#lbNa').input_value(),'s':page.locator('#lbS').input_value()})
 check('FIX01-02',page.locator('#lbComp').input_value()=='' and page.locator('#lbDecl').input_value()=='' and page.locator('#lbNm').input_value()=='Produk kedua')
 # Input must require verification after new AI product, despite previous confirmed product.
 check('FIX01-03',page.locator('#lbSave').is_disabled() and not page.locator('#lbVf').is_checked())
 # saving prior values remains untouched if storage quota fails
 enter(page,'#oralStatus','oral');enter(page,'#lv','4');enter(page,'#cair','2');enter(page,'#lvBy','Petugas sintetis');enter(page,'#lvDate','2026-10-01');page.evaluate('window.__FAIL_STORAGE=true');page.locator('#saveLv').evaluate('(el)=>el.click()')
 rx=page.evaluate('localStorage.dump()').get('pulih_rx')
 check('FIX01-04',rx is None and 'tidak' in page.locator('#lvMsg').inner_text().lower(),page.locator('#lvMsg').inner_text())
 check('FIX01-05',page.evaluate('window.SANTAP_V6_BRIDGE.getRx().lv')=='',page.evaluate('window.SANTAP_V6_BRIDGE.getRx()'))
 # meal: must not falsely clear note, nor add row if setItem fails
 enter(page,'#mNote','Catatan uji');page.locator('#addMeal').evaluate('(el)=>el.click()')
 meals=page.evaluate('localStorage.dump()').get('pulih_meals')
 check('FIX01-06',meals is None and page.locator('#mNote').input_value()=='Catatan uji' and 'tidak' in (page.locator('#mMsg').inner_text() if page.locator('#mMsg').count() else '[missing status]').lower())
 # product save: clear form and success message only after actual commit
 page.locator('#lbVf').evaluate('(el)=>{el.checked=true;el.dispatchEvent(new Event("change"))}');enter(page,'#lbNa','230');page.locator('#lbSave').evaluate('(el)=>el.click()')
 check('FIX01-07',page.locator('#lbNm').input_value()=='Produk kedua' and not page.evaluate('localStorage.dump()').get('pulih_prods') and 'tidak' in page.locator('#lbMsg').inner_text().lower(),page.locator('#lbMsg').inner_text())
 # restoration of storage availability: valid saving must work and model reflect persisted records.
 page.evaluate('window.__FAIL_STORAGE=false');page.locator('#saveLv').evaluate('(el)=>el.click()')
 check('FIX01-08',bool(page.evaluate('localStorage.dump()').get('pulih_rx')) and page.evaluate('window.SANTAP_V6_BRIDGE.getRx().lv')=='4')
 page.locator('#addMeal').evaluate('(el)=>el.click()');check('FIX01-09',len(page.evaluate('JSON.parse(localStorage.dump().pulih_meals||"[]")'))==1 and page.locator('#mNote').input_value()=='')
 page.locator('#lbSave').evaluate('(el)=>el.click()');check('FIX01-10',len(page.evaluate('JSON.parse(localStorage.dump().pulih_prods||"[]")'))==1 and page.locator('#lbNm').input_value()=='')
 # Changing a previously saved rencana must not replace it when storage fails.
 page.evaluate('window.__FAIL_STORAGE=true')
 enter(page,'#lv','5');page.locator('#saveLv').evaluate('(el)=>el.click()')
 unchanged=page.evaluate('JSON.parse(localStorage.dump().pulih_rx||"{}")')
 check('FIX01-16',unchanged.get('lv')=='4' and page.evaluate('window.SANTAP_V6_BRIDGE.getRx().lv')=='4',unchanged)
 # Failure to delete must preserve stored and in-memory records.
 page.evaluate('window.__FAIL_STORAGE=true')
 page.locator('#mRows button[data-del]').first.evaluate('(el)=>el.click()')
 check('FIX01-11',len(page.evaluate('JSON.parse(localStorage.dump().pulih_meals||"[]")'))==1 and 'tidak berhasil' in page.locator('#mMsg').inner_text().lower())
 page.locator('#lbRows button[data-pdel]').first.evaluate('(el)=>el.click()')
 check('FIX01-12',len(page.evaluate('JSON.parse(localStorage.dump().pulih_prods||"[]")'))==1 and 'tidak berhasil' in page.locator('#lbMsg').inner_text().lower())
 page.evaluate('window.__FAIL_STORAGE=false')
 page.locator('#mRows button[data-del]').first.evaluate('(el)=>el.click()')
 page.locator('#lbRows button[data-pdel]').first.evaluate('(el)=>el.click()')
 check('FIX01-13',len(page.evaluate('JSON.parse(localStorage.dump().pulih_meals||"[]")'))==0 and len(page.evaluate('JSON.parse(localStorage.dump().pulih_prods||"[]")'))==0)
 fill_json(page,None)
 check('FIX01-14','JSON' in page.locator('#phMsg').inner_text())
 check('FIX01-15',not errors,errors)
 b.close()
raw={'suite':'FIX-01 regression on SANTAP v6.0-beta5.4','candidate':'6.0-beta5.4','baseline_sha256':'864997d1a703a85b61319db4d8e5168b1b303b7169881fc79a96c2f4a8ab9ca1','results':results,'passed':sum(r['status']=='PASS' for r in results),'failed':sum(r['status']=='FAIL' for r in results)}
(ROOT/'tests'/'FIX03_REG_OLD_INTEGRITY.json').write_text(json.dumps(raw,ensure_ascii=False,indent=2))
print('SUMMARY',raw['passed'],'/',len(results));sys.exit(bool(raw['failed']))
