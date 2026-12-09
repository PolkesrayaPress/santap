"""Isolated Chromium UI test with fake browser storage. No live site and no network."""
import re,json,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
html=(ROOT/'index.html').read_text()
html=re.sub(r'<link[^>]+(?:fonts\.googleapis\.com|fonts\.gstatic\.com)[^>]*>','',html)
for f in ['santap-tab-guard.js','santap-v6.js','santap-backup.js','santap-laporan.js']:
 html=html.replace(f'<script src="{f}" defer></script>', '<script>'+ (ROOT/f).read_text()+'</script>')
html=re.sub(r"<script>if\('serviceWorker'.*?</script>",'',html,flags=re.S)
INIT='''
Object.defineProperty(window,'localStorage',{configurable:true,value:(()=>{let o={};return {getItem:k=>Object.hasOwn(o,k)?o[k]:null,setItem:(k,v)=>{o[k]=String(v)},removeItem:k=>{delete o[k]},clear:()=>{o={}},key:i=>Object.keys(o)[i]??null,get length(){return Object.keys(o).length},dump:()=>({...o})}})()});window.scrollTo=()=>{};
'''
results=[]
def check(name,value,info=''):
 results.append({'id':name,'status':'PASS' if value else 'FAIL','info':str(info)[:180]});print(name,'PASS' if value else 'FAIL',str(info)[:60])
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-background-networking'])
 page=browser.new_page(viewport={'width':390,'height':844},accept_downloads=False)
 page.route('**/*',lambda route:route.abort())
 errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto('about:blank');page.evaluate(INIT);page.set_content(html,wait_until='domcontentloaded',timeout=30000)
 page.evaluate("location.hash='#ringkas'");page.wait_for_timeout(100)
 check('BUI-01',page.locator('#controlReport').count()==1 and page.locator('#controlReportGenerate').is_visible(),'controls present')
 check('BUI-02','Belum ada laporan' in page.locator('#controlReportText').inner_text(),'empty initial state')
 before_report=page.evaluate('JSON.stringify(localStorage.dump())')
 page.locator('#controlReportGenerate').click()
 s=page.locator('#controlReportText').inner_text()
 check('BUI-03','Tidak ada catatan makan' in s and '7 hari kalender' in s,'initial empty report')
 check('BUI-04',before_report==page.evaluate('JSON.stringify(localStorage.dump())'),'report does not mutate initialized storage')
 page.evaluate('''()=>{localStorage.setItem('pulih_meals',JSON.stringify([{d:new Date().toLocaleDateString('en-CA'),t:'Siang',s:25,n:'Susah makan <b>TAG</b>'}]));}''')
 page.locator('#controlReportGenerate').click()
 check('BUI-05','TAG' in page.locator('#controlReportText').inner_text() and page.locator('#controlReportText b').count()==0,'safe text rendering')
 page.locator('#controlPeriod').select_option('30')
 check('BUI-06','perlu dibuat ulang' in page.locator('#controlReportStatus').inner_text().lower(),'stale report reset')
 page.locator('#controlReportGenerate').click()
 check('BUI-07','30 hari kalender' in page.locator('#controlReportText').inner_text(),'30-day choice')
 page.evaluate('localStorage.setItem("pulih_weight", "{")')
 page.locator('#controlReportGenerate').click()
 check('BUI-08','tidak terbaca' in page.locator('#controlReportStatus').inner_text() and not page.locator('#controlReportText').inner_text(),'corrupted records fail closed')
 page.evaluate('localStorage.removeItem("pulih_weight")');page.locator('#controlReportGenerate').click()
 page.emulate_media(media='print');page.evaluate("document.body.classList.add('santap-print-report')")
 a=page.locator('#controlReport').evaluate('(e)=>getComputedStyle(e).display')
 b=page.locator('#backupCard').evaluate('(e)=>getComputedStyle(e).display')
 c=page.locator('#controlReportText').evaluate('(e)=>getComputedStyle(e).whiteSpace')
 check('BUI-09',a!='none' and b=='none' and c=='pre-wrap',f'print report={a}, backup={b}, white-space={c}')
 page.emulate_media(media='screen');page.evaluate("document.body.classList.remove('santap-print-report')")
 check('BUI-10',page.locator('.chapter-grid a').count()==7 and page.locator('#drinkAdd').count()==1 and page.locator('#planAdd').count()==1,'old sections remain')
 check('BUI-11','PLP Ahli Muda' in page.locator('footer').inner_text() and page.locator('select#role').count()==0,'developer credit preserved, no PLP user role')
 check('BUI-12',page.locator('body').evaluate('(e)=>e.scrollWidth<=window.innerWidth'),'390 px overflow')
 check('BUI-13',not errors,errors)
 page.locator('#controlReport').scroll_into_view_if_needed();page.screenshot(path=str(ROOT/'tests'/'BETA5_LAPORAN_390.png'),full_page=False)
 # 1440 viewport, same rendered interface
 page.set_viewport_size({'width':1440,'height':900});page.wait_for_timeout(100)
 check('BUI-14',page.locator('body').evaluate('(e)=>e.scrollWidth<=window.innerWidth'),'1440 px overflow')
 # Independent page for regression of previously protected clinical input workflows.
 q=browser.new_page(viewport={'width':390,'height':844});q.route('**/*',lambda route:route.abort())
 q.goto('about:blank');q.evaluate(INIT);q.set_content(html,wait_until='domcontentloaded',timeout=30000)
 def setv(id,value):q.locator('#'+id).evaluate('(el,v)=>{el.value=v;el.dispatchEvent(new Event("change",{bubbles:true}));}',value)
 def rx(food,fluid,oral='oral'):
  for k,v in [('oralStatus',oral),('lv',food),('cair',fluid),('lvBy','Petugas sintetis'),('lvDate','2026-12-01'),('menu','Bubur resep')]:setv(k,v)
  q.locator('#saveLv').evaluate('(el)=>el.click()')
 rx('4','');setv('drinkDate','2026-12-01');setv('drinkMl','100');q.locator('#drinkAdd').evaluate('(el)=>el.click()')
 check('REG5-01',not q.evaluate('localStorage.getItem("pulih_drink")'),'drink blocked without fluid level')
 rx('','2')
 check('REG5-02',q.locator('#planAdd').is_disabled(),'menu blocked without food level')
 rx('4','2');setv('drinkMl','100');q.locator('#drinkAdd').evaluate('(el)=>el.click()')
 check('REG5-03',len(q.evaluate('JSON.parse(localStorage.getItem("pulih_drink")||"[]")'))==1,'valid liquid plan permits recording')
 rx('4','2','nil');setv('drinkMl','100');q.locator('#drinkAdd').evaluate('(el)=>el.click()')
 check('REG5-04',len(q.evaluate('JSON.parse(localStorage.getItem("pulih_drink")||"[]")'))==1 and q.locator('#planAdd').is_disabled(),'not orally permitted blocks future entries')
 q.close()
 browser.close()
(ROOT/'tests'/'BETA5_REPORT_BROWSER.json').write_text(json.dumps(results,ensure_ascii=False,indent=2))
print('UI RESULT',sum(x['status']=='PASS' for x in results),'/',len(results))
sys.exit(0 if all(x['status']=='PASS' for x in results) else 1)
