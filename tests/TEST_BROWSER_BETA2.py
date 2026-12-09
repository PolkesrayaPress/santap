"""Focused SANTAP browser regression with synthetic local storage; browser served about:blank.
Static harness; does not imply HTTPS, SW, or clinical validation.
"""
import json, re, sys
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
html=(ROOT/'index.html').read_text()
new=(ROOT/'santap-v6.js').read_text()
html=html.replace('<script src="santap-v6.js" defer></script>', '<script>'+new+'</script>')
# sandbox HTML loaded from about:blank, no origin storage; mock persistence.
INIT='''Object.defineProperty(window,'localStorage',{configurable:true,value:(()=>{let o={};return {getItem:k=>Object.prototype.hasOwnProperty.call(o,k)?o[k]:null,setItem:(k,v)=>{o[k]=String(v)},removeItem:k=>{delete o[k]},clear:()=>{o={}},key:i=>Object.keys(o)[i]??null,get length(){return Object.keys(o).length},dump:()=>({...o})}})()});window.scrollTo=()=>{};'''
results=[]
def result(name,ok,detail=''):
 results.append({'id':name,'status':'PASS' if ok else 'FAIL','detail':str(detail)[:400]});print(name,'PASS' if ok else 'FAIL',detail)

def set_value(page, selector, value):
 page.evaluate('([s,v])=>{const el=document.querySelector(s);el.value=v;el.dispatchEvent(new Event("input",{bubbles:true}));el.dispatchEvent(new Event("change",{bubbles:true}));}', [selector,value])
def press(page, selector):
 page.evaluate('(s)=>document.querySelector(s).click()',selector)
def set_rx(page, oral='oral', food='4', fluid='2', menu='Bubur halus'):
 for field,value in [('oralStatus',oral),('lv',food),('cair',fluid),('lvBy','Terapis wicara (uji sintetis)'),('lvDate','2026-10-15'),('menu',menu)]:
  set_value(page,'#'+field,value)
 press(page,'#saveLv')
 return page.locator('#lvMsg').inner_text()

with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox'])
 page=browser.new_page(viewport={'width':390,'height':844})
 errors=[];page.on('pageerror',lambda e: errors.append(str(e)))
 page.goto('about:blank');page.evaluate(INIT)
 page.set_content(html,wait_until='domcontentloaded')
 page.wait_for_timeout(200)
 result('B01-BASIC',not errors and page.locator('.chapter-grid a').count()==7,errors)
 result('B02-ROLE',page.locator('body').inner_text().count('PLP Ahli Muda')>=1 and not page.locator('select#role').count(),'PLP developer only')
 # first no fluid level: should not allow fluid diary
 status=set_rx(page,food='4',fluid='',menu='Bubur halus')
 set_value(page,'#drinkDate','2026-10-15');set_value(page,'#drinkMl','120');page.locator('#drinkAdd').evaluate('(el)=>el.click()')
 msg=page.locator('#drinkMsg').inner_text()
 dr=page.evaluate('localStorage.getItem("pulih_drink")')
 result('SAFE-FLUID-NO-LEVEL', not dr and ('cairan' in msg.lower() or 'level' in msg.lower()),f'{msg}; stored {dr}')
 # food menu should be blocked when only fluid level exists
 status=set_rx(page,food='',fluid='2',menu='Bubur halus')
 page.wait_for_timeout(100)
 result('SAFE-MENU-NO-LEVEL',page.locator('#planAdd').is_disabled(),'planAdd.disabled '+str(page.locator('#planAdd').is_disabled()))
 # Proper rx allowed to save fluid+menu
 set_rx(page,food='4',fluid='2',menu='Bubur halus')
 set_value(page,'#drinkMl','120');page.locator('#drinkAdd').evaluate('(el)=>el.click()')
 dr=page.evaluate('JSON.parse(localStorage.getItem("pulih_drink")||"[]")')
 result('REG-FLUID-ALLOW',len(dr)==1,dr)
 set_value(page,'#planDate','2026-10-20');set_value(page,'#planFood','0');page.locator('#planAdd').evaluate('(el)=>el.click()')
 pl=page.evaluate('JSON.parse(localStorage.getItem("pulih_menuPlans")||"[]")')
 result('REG-MENU-ALLOW',len(pl)==1,pl)
 # changing rx means previous plan must not silently remain an active plan
 set_rx(page,food='5',fluid='3',menu='Bubur saring')
 plan_text=page.locator('#planList').inner_text()
 result('SAFE-PLAN-STALE',('perlu konfirmasi' in plan_text.lower() or 'riwayat' in plan_text.lower() or 'tidak aktif' in plan_text.lower()),plan_text[:250])
 # NPO should disable new menu and fluid logging and retain history
 set_value(page,'#oralStatus','nil')
 page.locator('#saveLv').evaluate('(el)=>el.click()')
 result('SAFE-NPO-BLOCK-PLAN',page.locator('#planAdd').is_disabled(),'NPO disabled')
 set_value(page,'#drinkMl','150');page.locator('#drinkAdd').evaluate('(el)=>el.click()')
 after=page.evaluate('JSON.parse(localStorage.getItem("pulih_drink")||"[]")')
 result('SAFE-NPO-BLOCK-FLUID',len(after)==1,page.locator('#drinkMsg').inner_text())
 result('SAFE-NPO-PRESERVE-HISTORY',len(page.evaluate('JSON.parse(localStorage.getItem("pulih_menuPlans")||"[]")'))==1,'historic entry exists')
 # Additional regression for beta1 modules and reset logic.
 set_value(page,'#weightDate','2026-10-15');set_value(page,'#weightKg','65.2');press(page,'#weightAdd')
 wg=page.evaluate('JSON.parse(localStorage.getItem("pulih_weight")||"[]")')
 result('REG-WEIGHT',len(wg)==1 and wg[0]['kg']==65.2,wg)
 page.evaluate('()=>{const el=document.querySelector("#warfarinYes");el.checked=true;el.dispatchEvent(new Event("change",{bubbles:true}));}')
 set_value(page,'#vitkDate','2026-10-15');set_value(page,'#vitkNote','Satu mangkuk sayuran, data sintetis');press(page,'#vitkAdd')
 vk=page.evaluate('JSON.parse(localStorage.getItem("pulih_vitk")||"[]")')
 result('REG-WARFARIN',len(vk)==1,vk)
 for i in range(5):
  page.evaluate('(i)=>{let e=document.querySelector(`input[name="care${i}"][value="ya"]`);e.checked=true}',i)
 press(page,'#careSave')
 care=page.evaluate('JSON.parse(localStorage.getItem("pulih_care")||"{}")')
 result('REG-CARE',len(care.get('answers',[]))==5,care)
 set_value(page,'#visitDate','2027-05-12');set_value(page,'#visitQ','Pertanyaan dari uji sintetis');press(page,'#visitAdd')
 vt=page.evaluate('JSON.parse(localStorage.getItem("pulih_visits")||"[]")')
 result('REG-VISIT',len(vt)==1,vt)
 result('REG-CLASS-QUIZ',page.locator('#classCheck').count()==1,'quiz available')
 result('REG-SUMMARY', '65.2' in page.evaluate('window.santapV6Summary().join(" ")') or '65,2' in page.evaluate('window.santapV6Summary().join(" ")'),'Measured BW summary')
 press(page,'#wipe');press(page,'#wipe')
 keys=page.evaluate('localStorage.dump()')
 result('REG-RESET',not [k for k in keys if k.startswith('pulih_')],keys)
 result('B03-NO-RUNTIME',not errors,errors)
 # Read a beta1 menu record (without prescription key) and preserve it as non-active history.
 page2=browser.new_page();old_errors=[];page2.on('pageerror',lambda er:old_errors.append(str(er)))
 page2.goto('about:blank');page2.evaluate(INIT)
 page2.evaluate("""() => {localStorage.setItem('pulih_rx', JSON.stringify({oralStatus:'oral',lv:'4',cair:'2',by:'Petugas uji',date:'2026-10-15',menu:'Bubur halus',naLim:'',alg:''}));localStorage.setItem('pulih_menuPlans',JSON.stringify([{d:'2026-10-20',meal:'Pagi',food:'Bubur halus',note:'catatan lama'}]));}""")
 page2.set_content(re.sub(r'<link rel="preconnect" href="https://fonts.googleapis.com">','',re.sub(r'<link href="https://fonts.googleapis.com/[^"]+" rel="stylesheet">','',html)),wait_until='domcontentloaded',timeout=10000);page2.wait_for_timeout(100)
 old_msg=page2.locator('#planList').inner_text()
 old_plans=page2.evaluate('JSON.parse(localStorage.getItem("pulih_menuPlans")||"[]")')
 result('MIG-BETA1-HISTORY',len(old_plans)==1 and 'riwayat saja' in old_msg.lower(),old_msg[:150])
 result('MIG-NO-RUNTIME',not old_errors,old_errors)
 page2.close();browser.close()
json_path=ROOT/'tests'/'BETA2_BROWSER_RESULTS.json'
json_path.write_text(json.dumps(results,indent=2,ensure_ascii=False))
print('SUMMARY',sum(r['status']=='PASS' for r in results),'/',len(results))
sys.exit(0 if all(r['status']=='PASS' for r in results) else 1)
