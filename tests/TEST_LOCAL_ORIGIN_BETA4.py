"""Optional real localhost secure-context PWA + two-tab smoke, using synthetic data only.
No production endpoint or personal data involved.
"""
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
import json,sys
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
class Handler(SimpleHTTPRequestHandler):
 def __init__(self,*a,**kw):super().__init__(*a,directory=str(ROOT),**kw)
 def log_message(self,*a):pass
server=ThreadingHTTPServer(('127.0.0.1',0),Handler)
Thread(target=server.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{server.server_port}/index.html'
results=[]
def ck(id,ok,details):
 results.append({'id':id,'status':'PASS' if ok else 'FAIL','detail':details});print(id,results[-1]['status'],details,flush=True)
try:
 with sync_playwright() as p:
  browser=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-background-networking'])
  context=browser.new_context(viewport={'width':390,'height':844},service_workers='allow')
  context.route('https://fonts.googleapis.com/**',lambda route:route.abort())
  context.route('https://fonts.gstatic.com/**',lambda route:route.abort())
  a=context.new_page();b=context.new_page()
  a.goto(url,wait_until='domcontentloaded',timeout=10000)
  b.goto(url,wait_until='domcontentloaded',timeout=10000)
  a.wait_for_timeout(500);b.wait_for_timeout(500)
  ck('ORIGIN-01',a.evaluate("!!window.SANTAP_TAB_GUARD&&!SANTAP_TAB_GUARD.isLocked()") and b.evaluate("!!window.SANTAP_TAB_GUARD&&!SANTAP_TAB_GUARD.isLocked()"),'two tabs loaded on same localhost origin')
  a.evaluate("localStorage.setItem('pulih_weight',JSON.stringify([{d:'2026-12-09',kg:65.5}]))")
  b.wait_for_timeout(500)
  ck('ORIGIN-02',b.evaluate('SANTAP_TAB_GUARD.isLocked()') and b.locator('#tabDataWarning').is_visible() and b.locator('#drinkAdd').is_disabled(),'real browser storage event locks second tab')
  ck('ORIGIN-03',not a.evaluate('SANTAP_TAB_GUARD.isLocked()'),'writing tab remains editable')
  a.evaluate("localStorage.removeItem('pulih_weight')")
  a.wait_for_timeout(250)
  # Cache shell may be present after registration; this is localhost, not deployed HTTPS.
  sw=a.evaluate("async()=>{if(!('serviceWorker' in navigator))return {supported:false};try{await navigator.serviceWorker.ready;return {supported:true,keys:await caches.keys(),controller:!!navigator.serviceWorker.controller}}catch(e){return {error:String(e)}}}")
  ck('ORIGIN-04',bool(sw.get('supported') and 'santap-shell-v6-beta4' in sw.get('keys',[])),'localhost service worker registered and cached shell')
  context.set_offline(True)
  offline=context.new_page()
  try:
   offline.goto(url,wait_until='domcontentloaded',timeout=10000)
   ok=offline.locator('#brand').count()>=0 and offline.locator('#saveLv').count()==1
  except Exception:ok=False
  ck('ORIGIN-05',ok,'page opened offline after warm cache in localhost origin')
  context.set_offline(False)
  browser.close()
finally:
 server.shutdown();server.server_close()
(ROOT/'tests'/'BETA4_LOCAL_ORIGIN_RESULTS.json').write_text(json.dumps(results,indent=2,ensure_ascii=False))
print('LOCAL ORIGIN',sum(x['status']=='PASS' for x in results),'/',len(results))
sys.exit(0 if results and all(x['status']=='PASS' for x in results) else 1)
