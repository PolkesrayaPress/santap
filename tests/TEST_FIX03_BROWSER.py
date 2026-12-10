"""FIX-03 browser tests, synthetic localStorage only. No clinical validation or production site."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json,re,sys
root=Path(__file__).resolve().parents[1]
html=(root/'index.html').read_text()
html=re.sub(r'<link[^>]*(?:fonts.googleapis.com|fonts.gstatic.com)[^>]*>', '', html)
for name in ['santap-storage-health.js','santap-tab-guard.js','santap-v6.js','santap-backup.js','santap-laporan.js']:
    html=html.replace('<script src="'+name+'"'+(' defer' if name!='santap-storage-health.js' else '')+'></script>', '<script>\n'+(root/name).read_text()+'\n</script>')
html=html.replace("if('serviceWorker' in navigator && (location.protocol==='https:'||location.hostname==='localhost'))", "if(false)")
results=[]
def ck(name,val,extra=''):
    results.append({'id':name,'status':'PASS' if val else 'FAIL','detail':str(extra)[:160]})
    print(('PASS' if val else 'FAIL'),name,str(extra)[:100])
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-background-networking'])
    def prepare(seed):
        pg=browser.new_page(viewport={'width':390,'height':844})
        errors=[];pg.on('pageerror',lambda e:errors.append(str(e)))
        pg.goto('about:blank')
        pg.evaluate("""(seed)=>{const db={...seed};Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem:k=>Object.prototype.hasOwnProperty.call(db,k)?db[k]:null,setItem:(k,v)=>db[k]=String(v),removeItem:k=>delete db[k],clear:()=>{for(const k of Object.keys(db))delete db[k]},dump:()=>({...db})}});window.scrollTo=()=>{}}""",seed)
        pg.set_content(html,wait_until='load');return pg,errors
    bad,errors=prepare({'pulih_meals':'{rusak'})
    ck('UI-01 corruption banner visible',bad.locator('#storageHealthWarning').is_visible())
    ck('UI-02 identifies category', 'meals' in bad.locator('#storageHealthKeys').inner_text())
    ck('UI-03 original data retained',bad.evaluate('localStorage.getItem("pulih_meals")')=='{rusak')
    ck('UI-04 journal editing disabled',bad.locator('#addMeal').is_disabled())
    bad.screenshot(path=str(root/'tests'/'FIX03_STORAGE_WARNING_390.png'))
    ck('UI-05 non-secure context blocks WebCrypto recovery',bad.locator('#backupRestore').is_disabled() and 'HTTPS' in bad.locator('#backupStatus').inner_text())
    bad.evaluate("location.hash='#ringkas'");bad.wait_for_timeout(80)
    ck('UI-06 emergency option revealed on summary',bad.locator('#backupEmergency').is_visible())
    ck('UI-07 emergency explanation visible',bad.locator('#backupEmergencyHelp').is_visible())
    ck('UI-08 corrupt data not overwritten',bad.evaluate("() => {document.getElementById('addMeal').click(); return localStorage.getItem('pulih_meals')}")=='{rusak')
    ck("UI-09 source did not throw page errors",len(errors)==0,errors)
    ck('UI-10 no horizontal overflow at 390px',bad.evaluate('document.documentElement.scrollWidth<=innerWidth'))
    bad.close()
    good,errors=prepare({'pulih_meals':'[]','pulih_rx':'{}'})
    ck('UI-11 healthy data has no banner',not good.locator('#storageHealthWarning').is_visible())
    ck('UI-12 healthy journal action enabled',not good.locator('#addMeal').is_disabled())
    ck('UI-13 emergency button hidden when healthy',not good.locator('#backupEmergency').is_visible())
    ck('UI-14 healthy store writes',good.evaluate('window.SANTAP_STORAGE_HEALTH.isLocked()')==False and good.evaluate("() => {localStorage.setItem('pulih_meals','[]');return localStorage.getItem('pulih_meals')}")=='[]')
    ck('UI-15 healthy boot without page errors',len(errors)==0,errors)
    good.close()
    late,errors=prepare({})
    late.evaluate("localStorage.setItem('pulih_meals','{rusak')")
    ck('UI-16 late corruption triggers warning on save',late.evaluate("() => {document.getElementById('addMeal').click();return window.SANTAP_STORAGE_HEALTH.isLocked()}") and late.locator('#storageHealthWarning').is_visible())
    ck('UI-17 late corruption preserved',late.evaluate('localStorage.getItem("pulih_meals")')=='{rusak')
    late.close()
    browser.close()
summary={'candidate':'v6.0-beta5.5','suite':'FIX03 Chromium data synthetic / about:blank','passed':sum(x['status']=='PASS' for x in results),'failed':sum(x['status']=='FAIL' for x in results),'results':results}
(root/'tests'/'FIX03_BROWSER_RESULTS.json').write_text(json.dumps(summary,ensure_ascii=False,indent=2))
print('SUMMARY',summary['passed'],'/',len(results))
sys.exit(bool(summary['failed']))
