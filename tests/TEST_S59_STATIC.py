"""Read-only contract/syntax checks for SANTAP beta5.9 vs immutable beta5.8 source archive."""
from pathlib import Path
from bs4 import BeautifulSoup
import json,hashlib,subprocess,zipfile,sys,re,tempfile,os
R=Path(__file__).resolve().parents[1]
BASE=Path(os.environ.get('SANTAP_BASELINE_ZIP',str(R.parent.parent/'santap-github-v6.0-beta5.8.zip')))
results=[]
def check(id,method):
 try:method();results.append({'id':id,'status':'PASS'});print('PASS',id)
 except Exception as e:results.append({'id':id,'status':'FAIL','detail':str(e)[:250]});print('FAIL',id,str(e)[:250])
def require(x,why):
 if not x:raise AssertionError(why)
with zipfile.ZipFile(BASE) as z:
 old_html=z.read('santap/index.html').decode()
 new_html=(R/'index.html').read_text()
 def untouched():
  protected=['santap-v6.js','santap-laporan.js','santap-tab-guard.js','santap-storage-health.js','manifest.webmanifest','design-system/MASTER.md','server-opsional/api/chat.php','server-opsional/api/label.php','server-opsional/api/config.sample.php','server-opsional/api/.htaccess','server-opsional/BACA-SAYA-SERVER.txt','icon.svg']
  for f in protected:
   require(z.read('santap/'+f)==(R/f).read_bytes(),f+' changed unexpectedly')
 check('S59-ST01-protected-runtime-byte-identical',untouched)
 def diff_html():
  hist='<tr><td><b>6.0-beta5.9</b></td><td>Riwayat pengamatan hingga 500 catatan dapat dibuka dalam halaman-halaman berisi 30 catatan, termasuk koreksi dan hapus catatan lama.</td></tr>\n'
  require(new_html.replace(hist,'').replace('beta5.9','beta5.8')==old_html,'index.html changed beyond version/history strings')
  require(z.read('santap/santap-backup.js').decode()==(R/'santap-backup.js').read_text().replace('6.0-beta5.9','6.0-beta5.8'),'backup script modified beyond appVersion')
  require(z.read('santap/sw.js').decode()==(R/'sw.js').read_text().replace('beta5-9','beta5-8'),'SW modified beyond cache id')
 check('S59-ST02-version-only-other-runtime',diff_html)
 def ui_contract():
  a=BeautifulSoup(old_html,'html.parser');b=BeautifulSoup(new_html,'html.parser')
  require(str(a.select_one('footer'))==str(b.select_one('footer')).replace('beta5.9','beta5.8'),'footer changed unexpectedly')
  for selector in ['.mainnav','.book-bottom','.subnav']:
   require([str(x) for x in a.select(selector)]==[str(x) for x in b.select(selector)],selector+' changed')
  require([str(x) for x in a.select('style')]==[str(x) for x in b.select('style')],'theme CSS changed')
  require(len(b.select('footer a'))==18,'expected 18 footer links')
 check('S59-ST03-nav-footer-style-preserved',ui_contract)
 def code_contract():
  s=(R/'santap-observasi.js').read_text()
  require("const STORAGE_KEY='pulih_swallowObservations'" in s,'storage key changed')
  require('const PAGE_SIZE=30' in s and "data-obs-page=\"next\"" in s,'page UI missing')
  require("Math.max(0,Math.min(pageIndex,pageCount-1))" in s,'page clamp missing')
  require("save(localStorage,next)" in s and "window.confirm" in s,'storage/confirm missing')
  require("validEntry(x)" in s,'entry validation missing')
 check('S59-ST04-observation-contract',code_contract)
 def syntax():
  files=list(R.glob('*.js'))
  for f in files:
   p=subprocess.run(['node','--check',str(f)],capture_output=True,text=True)
   require(p.returncode==0, f.name+' '+p.stderr[:100])
  a=BeautifulSoup(new_html,'html.parser')
  inline=[s.text for s in a.select('script') if not s.get('src') and not s.get('type')]
  for i,src in enumerate(inline):
   with tempfile.NamedTemporaryFile(suffix='.js',mode='w',encoding='utf-8',delete=True) as h:
    h.write(src);h.flush()
    p=subprocess.run(['node','--check',h.name],capture_output=True,text=True)
    require(p.returncode==0,f'inline script #{i} failed: '+p.stderr[:100])
  print('JS syntax',len(files),'external,',len(inline),'inline')
 check('S59-ST05-js-syntax',syntax)
 def php():
  for f in (R/'server-opsional/api').glob('*.php'):
   p=subprocess.run(['php','-l',str(f)],capture_output=True,text=True)
   require(p.returncode==0, f.name+' '+p.stderr[:100])
 check('S59-ST06-php-lint',php)
 def pwa():
  sw=(R/'sw.js').read_text()
  require('santap-shell-v6-beta5-9' in sw,'cache stale')
  require("'./santap-observasi.js'" in sw,'observation missing')
  require('if(url.pathname.includes(\'/api/\')' in sw,'API exclusion missing')
 check('S59-ST07-shell-contract',pwa)
 def no_new_external():
  require((R/'index.html').read_text().count('https://')==old_html.count('https://'),'external URLs added')
  require('fetch(' not in (R/'santap-observasi.js').read_text(),'observation code must not transmit data')
 check('S59-ST08-no-data-egress-from-module',no_new_external)
status=sum(x['status']=='PASS' for x in results)
report={'project_id':'SANTAP','candidate':'v6.0-beta5.9','baseline_sha256':hashlib.sha256(BASE.read_bytes()).hexdigest(),'method':'source diff, Node --check, PHP -l','count':len(results),'passed':status,'tests':results}
(R/'tests/S59_STATIC_RESULTS.json').write_text(json.dumps(report,indent=2))
print('RESULT',status,'/',len(results));sys.exit(0 if status==len(results) else 1)
