"""Isolated report UI integration: CSS from source, only the report JS executed with mock storage."""
from pathlib import Path
from bs4 import BeautifulSoup
from playwright.sync_api import sync_playwright
import json,sys
ROOT=Path(__file__).resolve().parent.parent
soup=BeautifulSoup((ROOT/'index.html').read_text(),'html.parser')
css=soup.select_one('style').get_text()
card=soup.select_one('#controlReport')
assert card
# isolated DOM slice, no app source JS besides report module
html='<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>'+css+'</style></head><body><main><section id="ringkas" class="page">'+str(card)+'</section></main></body></html>'
results=[]
def ck(k,value,detail=''):
 results.append({'id':k,'status':'PASS' if value else 'FAIL','actual':str(detail)[:350]})
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-background-networking'])
 page=browser.new_page(viewport={'width':390,'height':844},accept_downloads=False)
 page.route('**/*',lambda r:r.abort())
 errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto('about:blank')
 page.evaluate('''()=>{const m={}; Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem:k=>Object.hasOwn(m,k)?m[k]:null,setItem:(k,v)=>{m[k]=String(v)},removeItem:k=>delete m[k],snapshot:()=>JSON.stringify(m)}})}''')
 page.set_content(html)
 page.add_script_tag(content=(ROOT/'santap-laporan.js').read_text())
 date=page.evaluate('new Date().toLocaleDateString("en-CA")')
 page.evaluate('''d=>{localStorage.setItem('pulih_meals',JSON.stringify([{d,t:'Pagi',s:20,n:'catatan sintetis <tag>'},{d,t:'Siang',s:40,n:''}]));localStorage.setItem('pulih_drink',JSON.stringify([{d,ml:120},{d,ml:80}]));}''',date)
 original=page.evaluate('localStorage.snapshot()')
 page.locator('#controlReportGenerate').click()
 text=page.locator('#controlReportText').inner_text()
 ck('RUI-01', 'RINCIAN HARI YANG TERCATAT' in text, 'daily section displayed')
 ck('RUI-02', f'{date} |' in text and '2 catatan makan' in text and '200 ml dari 2 entri' in text, 'daily aggregation')
 ck('RUI-03', page.locator('#controlReportText tag').count()==0 and '<tag>' in text, 'untrusted text stays literal')
 ck('RUI-04',original==page.evaluate('localStorage.snapshot()'), 'report is read only')
 page.locator('#controlPeriod').select_option('14')
 ck('RUI-05','perlu dibuat ulang' in page.locator('#controlReportStatus').inner_text().lower(), 'period change invalidates preview')
 page.locator('#controlReportGenerate').click()
 ck('RUI-06','14 hari kalender' in page.locator('#controlReportText').inner_text(), '14-day period')
 page.evaluate('localStorage.setItem("pulih_weight","{")');page.locator('#controlReportGenerate').click()
 ck('RUI-07',not page.locator('#controlReportText').inner_text() and 'tidak terbaca' in page.locator('#controlReportStatus').inner_text(),'invalid data fail closed')
 page.evaluate('localStorage.removeItem("pulih_weight")');page.locator('#controlReportGenerate').click()
 page.emulate_media(media='print');page.evaluate("document.body.classList.add('santap-print-report')")
 ck('RUI-08',page.locator('#controlReportText').evaluate('el=>getComputedStyle(el).whiteSpace')=='pre-wrap','print retains formatting')
 page.emulate_media(media='screen');page.evaluate("document.body.classList.remove('santap-print-report')")
 ck('RUI-09',not errors,errors)
 ck('RUI-10',page.evaluate('document.documentElement.scrollWidth<=innerWidth'),'no horizontal overflow at 390px')
 page.locator('#controlReportText').scroll_into_view_if_needed();page.screenshot(path=str(ROOT/'tests'/'BETA5_2_REPORT_390.png'),full_page=False)
 browser.close()
out={'version':'6.0-beta5.2','method':'Chromium isolated report UI, fake storage, network denied, synthetic data','results':results,'passed':sum(x['status']=='PASS' for x in results),'failed':sum(x['status']=='FAIL' for x in results)}
(ROOT/'tests'/'BETA5_2_REPORT_UI_RESULTS.json').write_text(json.dumps(out,ensure_ascii=False,indent=2))
print('REPORT UI',out['passed'],'/',len(results))
for c in results:
 if c['status']=='FAIL':print('FAIL',c)
sys.exit(1 if out['failed'] else 0)
