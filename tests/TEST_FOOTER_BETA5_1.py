"""Author-written, safe visual fixture: render only CSS+footer HTML; never run uploaded JS."""
from pathlib import Path
import sys
from zipfile import ZipFile
from bs4 import BeautifulSoup
from playwright.sync_api import sync_playwright
import json
root=Path(__file__).resolve().parent.parent
out=root/'tests'
out.mkdir(exist_ok=True)
baseline=Path(sys.argv[1]) if len(sys.argv)>1 else root.parent/'santap-github-v6.0-beta5.zip'
if not baseline.exists(): raise SystemExit('Sediakan baseline: python TEST_FOOTER_BETA5_1.py /path/to/santap-github-v6.0-beta5.zip')
old=BeautifulSoup(ZipFile(baseline).read('santap/index.html'),'html.parser')
new=BeautifulSoup((root/'index.html').read_text(),'html.parser')
checks=[]
def ck(code, description, result, detail=''):
    checks.append({'id':code,'description':description,'status':'PASS' if result else 'FAIL','actual':str(detail)[:650]})

old_links=[(x.get('href'), x.get_text(' ',strip=True)) for x in old.select('footer a')]
new_links=[(x.get('href'), x.get_text(' ',strip=True)) for x in new.select('footer a')]
ck('FTR-01','Href dan teks semua tautan footer tetap sama',old_links==new_links,f'{len(old_links)} lama / {len(new_links)} baru')
ck('FTR-02','Ada 17 tautan daftar dan satu tautan logo',len(new.select('footer li a'))==17 and len(new.select('footer a.brand'))==1,len(new.select('footer li a')))
old_foot=old.select_one('footer')
new_foot=new.select_one('footer')
# Text footer (versi saja pengecualian) dan atribusi aman
old_text=old_foot.get_text(' ',strip=True).replace('Versi 6.0-beta5 · 2026','')
new_text=new_foot.get_text(' ',strip=True).replace('Versi 6.0-beta5.1 · 2026','')
ck('FTR-03','Atribusi dan teks footer selain nomor versi identik',old_text==new_text,'Deddy/Yetti tetap dalam footer')
css=new.select_one('style').get_text()
html_fixture='<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>'+css+'</style></head><body><main style="min-height:35px"></main>'+str(new_foot)+'</body></html>'
# No scripts from source, no source JS, no services
with sync_playwright() as p:
 browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-gpu'])
 for width,height,label in [(360,900,'SMALL'),(390,900,'MOBILE'),(768,900,'TABLET'),(1440,900,'DESKTOP')]:
  page=browser.new_page(viewport={'width':width,'height':height},device_scale_factor=1, reduced_motion='no-preference')
  page.set_content(html_fixture)
  anchors=page.locator('footer a')
  li=page.locator('footer li a')
  base=li.first.evaluate("a=>({dec:getComputedStyle(a).textDecorationLine,color:getComputedStyle(a).color,icon:getComputedStyle(a,'::before').maskImage,iconSize:getComputedStyle(a,'::before').width,gap:getComputedStyle(a).gap,hasBefore:getComputedStyle(a,'::before').content})")
  ck('FTR-04-'+label,'Semua footer link tanpa underline',all(v=='none' for v in anchors.evaluate_all('aa=>aa.map(a=>getComputedStyle(a).textDecorationLine)')),base)
  ck('FTR-05-'+label,'Tiap ikon ada dan memiliki mask gambar yang terdefinisi',all(x['display']!='none' and x['width']=='16px' and x['content']!='none' and x['mask']!='none' for x in li.evaluate_all("aa=>aa.map(a=>({display:getComputedStyle(a,'::before').display,width:getComputedStyle(a,'::before').width,content:getComputedStyle(a,'::before').content,mask:getComputedStyle(a,'::before').maskImage}))")),base)
  ck('FTR-06-'+label,'Warna default adalah butter yang berasal dari palet',base['color']=='rgb(254, 249, 199)',base['color'])
  li.first.hover()
  page.wait_for_timeout(240)
  hover=li.first.evaluate('a=>({color:getComputedStyle(a).color,iconColor:getComputedStyle(a,"::before").backgroundColor})')
  ck('FTR-07-'+label,'Hover menjadi mint pada teks dan ikon',hover['color']=='rgb(159, 236, 218)' and hover['iconColor']=='rgb(159, 236, 218)',hover)
  # Fokus keyboard: begin keyboard-driven interaction, focus anchor explicitly
  page.keyboard.press('Tab')
  li.nth(1).focus()
  page.wait_for_timeout(220)
  focus=li.nth(1).evaluate('a=>({color:getComputedStyle(a).color,outline:getComputedStyle(a).outlineStyle})')
  ck('FTR-08-'+label,'Fokus keyboard terlihat dan berubah warna',focus['color']=='rgb(159, 236, 218)' and focus['outline']!='none',focus)
  li.first.hover()
  page.wait_for_timeout(220)
  box=page.evaluate('({w:document.documentElement.scrollWidth, viewport:innerWidth})')
  ck('FTR-09-'+label,'Tidak ada overflow horizontal akibat footer',box['w']<=box['viewport'],box)
  if width in (390,1440): page.screenshot(path=str(out/f'BETA5_1_FOOTER_{width}.png'),full_page=True)
  # Tema gelap juga memakai footer background dan palet sama
  page.evaluate("document.documentElement.setAttribute('data-theme','dark')")
  page.mouse.move(10,20)
  page.wait_for_timeout(250)  # beri waktu transisi CSS 180 ms selesai setelah mouse keluar
  dark=li.first.evaluate('a=>({color:getComputedStyle(a).color,background:getComputedStyle(a.closest("footer")).backgroundColor})')
  ck('FTR-10-'+label,'Footer tetap kontras pada mode gelap',dark['background']=='rgb(11, 59, 64)' and dark['color']=='rgb(254, 249, 199)',dark)
  page.close()
 # check prefers reduced motion
 page=browser.new_page(reduced_motion='reduce')
 page.set_content(html_fixture)
 transition=page.locator('footer li a').first.evaluate('a=>({a:getComputedStyle(a).transitionDuration,icon:getComputedStyle(a,"::before").transitionDuration})')
 ck('FTR-11','Preferensi reduced motion menonaktifkan animasi',transition['a']=='0s' and transition['icon']=='0s',transition)
 page.close()
 browser.close()

def contrast(fore,back):
 def light(hexcode):
  cs=[int(hexcode[i:i+2],16)/255 for i in (1,3,5)]
  rgb=[x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in cs]
  return sum(a*b for a,b in zip(rgb,[.2126,.7152,.0722]))
 x,y=sorted([light(fore),light(back)],reverse=True)
 return (x+.05)/(y+.05)
normal=contrast('#FEF9C7','#0B3B40')
hover=contrast('#9FECDA','#0B3B40')
ck('FTR-12','Kontras normal dan hover memenuhi sekurang-kurangnya 4,5:1',normal>=4.5 and hover>=4.5,f'normal {normal:.2f}:1, hover {hover:.2f}:1')

summary={'version':'6.0-beta5.1','method':'Isolated Chromium static HTML+CSS fixture, source JavaScript not executed','results':checks,'passed':sum(x['status']=='PASS' for x in checks),'failed':sum(x['status']=='FAIL' for x in checks)}
(out/'BETA5_1_FOOTER_RESULTS.json').write_text(json.dumps(summary,indent=2,ensure_ascii=False))
print('PASS',summary['passed'],'FAIL',summary['failed'])
for c in checks:
 if c['status']!='PASS':print(c)
if summary['failed']:raise SystemExit(1)
