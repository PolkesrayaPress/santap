"""SANTAP FIX-02 browser tests, synthetic and isolated. No patient data or clinical approval."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import re,json,sys
root=Path(__file__).resolve().parents[1]
html=(root/'index.html').read_text()
html=re.sub(r'<link[^>]*(?:fonts.googleapis.com|fonts.gstatic.com)[^>]*>', '', html)
html=html.replace('<script src="santap-storage-health.js"></script>','<script>'+ (root/'santap-storage-health.js').read_text()+'</script>')
for n in ['santap-v6.js','santap-backup.js','santap-tab-guard.js','santap-laporan.js']:
 html=html.replace(f'<script src="{n}" defer></script>','')
js='''Object.defineProperty(window,'localStorage',{configurable:true,value:(()=>{const d={};return {getItem:k=>Object.prototype.hasOwnProperty.call(d,k)?d[k]:null,setItem:(k,v)=>{d[k]=String(v)},removeItem:k=>delete d[k],clear:()=>{for(const k of Object.keys(d))delete d[k]}}})()});window.scrollTo=()=>{};'''
results=[]
def ck(n,b,info=''):
 results.append({'id':n,'status':'PASS' if b else 'FAIL','actual':str(info)[:170]}); print(n,'PASS' if b else 'FAIL',str(info)[:90]);
def enter(page,sel,val): page.locator(sel).evaluate('(e,v)=>{e.value=v;e.dispatchEvent(new Event("input",{bubbles:true}));e.dispatchEvent(new Event("change",{bubbles:true}))}',str(val))
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-background-networking'])
 p=b.new_page(viewport={'width':390,'height':850});err=[];p.on('pageerror',lambda e:err.append(str(e)))
 p.goto('about:blank');p.evaluate(js);p.set_content(html,wait_until='domcontentloaded')
 enter(p,'#lbType','A1');enter(p,'#lbNm','Susu contoh');enter(p,'#lbS','5');enter(p,'#lbVol','100');enter(p,'#lbNa','0');enter(p,'#lbF','0');enter(p,'#lbComp','susu')
 ck('UI-01 default no Nutri-Level',p.locator('#lbLacMode').input_value()=='unknown' and 'tidak dapat ditentukan' in p.locator('#lbOut').inner_text().lower())
 enter(p,'#lbLacMode','known');enter(p,'#lbLac','5')
 ck('UI-02 known lactose subtraction',bool(re.search(r'Estimasi Nutri-Level:\s*A',p.locator('#lbOut').inner_text())),p.locator('#lbOut').inner_text()[:160])
 enter(p,'#lbLac','6');ck('UI-03 invalid lactose blocked','tidak dihitung' in p.locator('#lbOut').inner_text().lower())
 enter(p,'#lbLacMode','none');ck('UI-04 verified no lactose shows correct B',bool(re.search(r'Estimasi Nutri-Level:\s*B',p.locator('#lbOut').inner_text())))
 # Manual save clears dynamic non-persistent sugar certainty and requires entry again
 p.locator('#lbSave').evaluate('e=>e.click()')
 ck('UI-05 new product resets lactose mode',p.locator('#lbLacMode').input_value()=='unknown' and p.locator('#lbLac').input_value()=='' and 'Tersimpan' in p.locator('#lbMsg').inner_text())
 # AI import of new product must never inherit verified lactose from prior form
 enter(p,'#lbLacMode','known');enter(p,'#lbLac','2')
 data={'versi':'pulih-label-1','nama_produk':'Produk uji AI','jenis':'minuman_siap_minum','basis':'per_sajian','takaran_saji':100,'volume_saji_ml':100,'energi_kkal':80,'lemak_total_g':0,'lemak_jenuh_g':0,'protein_g':0,'gula_g':5,'natrium_mg':0,'komposisi':'air, gula','pernyataan_alergen':'','tidak_terbaca':[]}
 enter(p,'#byoJson',json.dumps(data));p.locator('#byoFill').evaluate('e=>e.click()')
 ck('UI-06 AI import resets lactose',p.locator('#lbLacMode').input_value()=='unknown' and p.locator('#lbLac').input_value()=='' and 'tidak dapat ditentukan' in p.locator('#lbOut').inner_text().lower())
 ck('UI-07 AI result requires label verification',p.locator('#lbSave').is_disabled())
 ck('UI-08 no runtime errors',not err,err)
 b.close()
(root/'tests'/'FIX03_REG_NUTRI_UI.json').write_text(json.dumps({'version':'6.0-beta5.4','method':'isolated Chromium with synthetic input','results':results,'passed':sum(r['status']=='PASS' for r in results),'failed':sum(r['status']=='FAIL' for r in results)},ensure_ascii=False,indent=2))
sys.exit(1 if any(r['status']=='FAIL' for r in results) else 0)
