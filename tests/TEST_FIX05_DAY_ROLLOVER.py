"""FIX-05 date roll-over tests. Synthetic data; no real patient data or network."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json, re, sys
root = Path(__file__).resolve().parents[1]
html = (root / 'index.html').read_text(encoding='utf-8')
html = re.sub(r'<link[^>]*(?:fonts.googleapis.com|fonts.gstatic.com)[^>]*>', '', html)
for name in ['santap-storage-health.js','santap-tab-guard.js','santap-v6.js','santap-backup.js','santap-laporan.js']:
    html = html.replace('<script src="'+name+'"'+(' defer' if name!='santap-storage-health.js' else '')+'></script>', '<script>\n'+(root / name).read_text(encoding='utf-8')+'\n</script>')
html = html.replace("if('serviceWorker' in navigator && (location.protocol==='https:'||location.hostname==='localhost'))", "if(false)")
results = []
def ck(case, ok, detail=''):
    results.append({'id':case,'status':'PASS' if ok else 'FAIL','detail':str(detail)[:180]})
    print(('PASS' if ok else 'FAIL'),case, detail)
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-background-networking'])
    def prepare():
        p = browser.new_page(viewport={'width':390,'height':844},timezone_id='Asia/Makassar')
        errs=[];p.on('pageerror',lambda e:errs.append(str(e)))
        p.goto('about:blank')
        p.evaluate('''() => {
          window.__fakeNow = '2026-12-09T15:55:00Z';
          const OriginalDate = window.Date;
          class FakeDate extends OriginalDate {
            constructor(...args){if(args.length)super(...args);else super(window.__fakeNow)}
            static now(){return new OriginalDate(window.__fakeNow).valueOf()}
          }
          window.Date=FakeDate;
          const db={};
          Object.defineProperty(window,'localStorage',{configurable:true,value:{
            getItem:k=>Object.prototype.hasOwnProperty.call(db,k)?db[k]:null,
            setItem:(k,v)=>db[k]=String(v),removeItem:k=>delete db[k],
            dump:()=>({...db})
          }});
          window.scrollTo=()=>{};
        }''')
        p.set_content(html,wait_until='load')
        return p,errs
    p,errors=prepare()
    ck('DAY-01 initial local day',p.locator('#mDate').input_value()=='2026-12-09')
    ck('DAY-02 seven-day chart ends on 09', '09/12' in p.locator('#mBars').inner_text())
    p.evaluate("window.__fakeNow='2026-12-09T16:10:00Z';document.dispatchEvent(new Event('visibilitychange'))")
    ck('DAY-03 auto date advances after midnight',p.locator('#mDate').input_value()=='2026-12-10',p.locator('#mDate').input_value())
    ck('DAY-04 chart advances after midnight','10/12' in p.locator('#mBars').inner_text(),p.locator('#mBars').inner_text()[-75:])
    ck('DAY-05 summary dates advance','RINGKASAN SANTAP (2026-12-10)' in p.locator('#sum').inner_text())
    ck('DAY-06 v6 default date advances',p.locator('#drinkDate').input_value()=='2026-12-10',p.locator('#drinkDate').input_value())
    ck('DAY-07 no runtime errors',not errors,errors)
    p.close()
    p,errors=prepare()
    p.evaluate("() => { document.getElementById('mDate').value='2026-12-04'; document.getElementById('weightDate').value='2026-12-05'; document.getElementById('planDate').value='2026-12-11' }")
    p.evaluate("window.__fakeNow='2026-12-09T16:10:00Z';document.dispatchEvent(new Event('visibilitychange'))")
    ck('DAY-08 manual meal date preserved',p.locator('#mDate').input_value()=='2026-12-04',p.locator('#mDate').input_value())
    ck('DAY-09 manual weight date preserved',p.locator('#weightDate').input_value()=='2026-12-05',p.locator('#weightDate').input_value())
    ck('DAY-10 manually chosen future plan date preserved',p.locator('#planDate').input_value()=='2026-12-11',p.locator('#planDate').input_value())
    ck('DAY-11 untouched drink date advances',p.locator('#drinkDate').input_value()=='2026-12-10',p.locator('#drinkDate').input_value())
    ck('DAY-12 no storage mutation on day change',not any(k.startswith('pulih_') and k!='pulih_vals' for k in p.evaluate('localStorage.dump()').keys()),p.evaluate('Object.keys(localStorage.dump())'))
    ck('DAY-13 no runtime errors manual dates',not errors,errors)
    p.close();browser.close()
summary={'candidate':'v6.0-beta5.6','suite':'FIX05 Date roll-over Chromium synthetic Asia/Makassar','passed':sum(x['status']=='PASS' for x in results),'failed':sum(x['status']=='FAIL' for x in results),'results':results}
(root/'tests'/'FIX05_DAY_ROLLOVER_RESULTS.json').write_text(json.dumps(summary,ensure_ascii=False,indent=2))
print('SUMMARY',summary['passed'],'/',len(results));sys.exit(bool(summary['failed']))
