"""Static DOM invariants + isolated Playwright CSS rendering. Does not execute application source JS."""
from pathlib import Path
from bs4 import BeautifulSoup
from zipfile import ZipFile
from playwright.sync_api import sync_playwright
import json,sys,re
ROOT=Path(__file__).resolve().parent.parent
BASE=Path(sys.argv[1]) if len(sys.argv)>1 else Path('/mnt/data/santap-github-v6.0-beta5.1.zip')
old=BeautifulSoup(ZipFile(BASE).read('santap/index.html'),'html.parser')
new=BeautifulSoup((ROOT/'index.html').read_text(),'html.parser')
checks=[]
def check(id,flag,detail=''):
 checks.append({'id':id,'status':'PASS' if flag else 'FAIL','actual':str(detail)[:550]})
old_links=[(a.get('href'),a.get_text(' ',strip=True)) for a in old.select('footer a')]
new_links=[(a.get('href'),a.get_text(' ',strip=True)) for a in new.select('footer a')]
check('FTR2-01',old_links==new_links, f'old={len(old_links)},new={len(new_links)}')
links=new.select('footer li a')
check('FTR2-02',len(links)==17 and len(new.select('footer a.brand'))==1)
icons=[a.select_one('svg.footer-link-icon') for a in links]
check('FTR2-03',all(x and x.get('aria-hidden')=='true' and x.get('focusable')=='false' for x in icons))
# Each link has distinct hand-drawn path geometry, no external icon requests.
shapes=[str(i).replace(' ','') if i else '' for i in icons]
check('FTR2-04',len(set(shapes))==17, f'unique shapes: {len(set(shapes))}')
check('FTR2-05',all(a.select_one('span') and a.select_one('span').get_text(strip=True) for a in links))
credits=['Deddy Eko Heryanto, S.T.','Yetti Wira Citerawati SY','PLP Ahli Muda']
check('FTR2-06',all(x in new.select_one('footer').get_text(' ',strip=True) for x in credits))
check('FTR2-07',len(new.select('select#role'))==0)
css=new.select_one('style').get_text()
fixture='<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>'+css+'</style></head><body>'+str(new.select_one('footer'))+'</body></html>'
with sync_playwright() as p:
 browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-background-networking'])
 for width,height in [(360,900),(390,900),(768,900),(1440,900)]:
  page=browser.new_page(viewport={'width':width,'height':height},reduced_motion='no-preference')
  page.route('**/*',lambda r:r.abort())
  page.set_content(fixture,wait_until='domcontentloaded')
  A=page.locator('footer li a')
  states=A.evaluate_all('els=>els.map(a=>({u:getComputedStyle(a).textDecorationLine,c:getComputedStyle(a).color,icon:getComputedStyle(a.querySelector("svg")).color,w:a.querySelector("svg").getBoundingClientRect().width}))')
  check(f'FTR2-08-{width}',len(states)==17 and all(s['u']=='none' and s['w']==16 and s['c']==s['icon'] and s['c']=='rgb(254, 249, 199)' for s in states),states[0] if states else '')
  A.first.hover();page.wait_for_timeout(250)
  hover=A.first.evaluate('a=>({color:getComputedStyle(a).color,icon:getComputedStyle(a.querySelector("svg")).color})')
  check(f'FTR2-09-{width}',hover=={'color':'rgb(159, 236, 218)','icon':'rgb(159, 236, 218)'},hover)
  A.nth(1).focus();page.wait_for_timeout(250)
  focus=A.nth(1).evaluate('a=>({color:getComputedStyle(a).color,outline:getComputedStyle(a).outlineStyle})')
  check(f'FTR2-10-{width}',focus['color']=='rgb(159, 236, 218)' and focus['outline']!='none',focus)
  check(f'FTR2-11-{width}',page.evaluate('document.documentElement.scrollWidth<=window.innerWidth'),width)
  page.mouse.move(0,0);page.evaluate("document.documentElement.dataset.theme='dark'");page.wait_for_timeout(250)
  normal=A.first.evaluate('a=>({c:getComputedStyle(a).color,bg:getComputedStyle(a.closest("footer")).backgroundColor})')
  check(f'FTR2-12-{width}',normal['c']=='rgb(254, 249, 199)' and normal['bg']=='rgb(11, 59, 64)',normal)
  if width in [390,1440]:page.screenshot(path=str(ROOT/'tests'/f'BETA5_2_FOOTER_{width}.png'),full_page=True)
  page.close()
 page=browser.new_page(reduced_motion='reduce');page.set_content(fixture)
 a=page.locator('footer li a').first
 dt=a.evaluate('a=>[getComputedStyle(a).transitionDuration,getComputedStyle(a.querySelector("svg")).transitionDuration]')
 check('FTR2-13',dt==['0s','0s'],dt)
 page.close();browser.close()
out={'version':'6.0-beta5.2','method':'DOM compare + Playwright Chromium isolated footer, no app source JS','baseline_sha256':'4ac00bf7609a5bb03e80c38c46578c9691618f68166a7d14e670b9f24b057cda','results':checks,'passed':sum(x['status']=='PASS' for x in checks),'failed':sum(x['status']=='FAIL' for x in checks)}
(ROOT/'tests'/'BETA5_2_FOOTER_RESULTS.json').write_text(json.dumps(out,ensure_ascii=False,indent=2))
print('FTR2 PASSED',out['passed'],'FAILED',out['failed'])
for c in checks:
 if c['status']=='FAIL':print('FAILED',c)
sys.exit(1 if out['failed'] else 0)
