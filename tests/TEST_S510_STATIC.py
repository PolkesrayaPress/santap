"""S510 protected contracts and read-only syntax checks compared to verified beta5.9 archive."""
from pathlib import Path
import sys,subprocess,re,zipfile,json,hashlib,tempfile
from bs4 import BeautifulSoup
R=Path(__file__).resolve().parents[1]
BASE=Path('/mnt/data/santap-github-v6.0-beta5.9.zip')
EXPECTED='299c5c7a2aa51ea37194e6a27176a9c6060889d5158c41088e5bf4e6e466a3cd'
results=[]
def check(i,fun):
 try: fun();results.append({'id':i,'status':'PASS'});print('PASS',i)
 except Exception as e: results.append({'id':i,'status':'FAIL','details':str(e)[:300]});print('FAIL',i,str(e)[:250])
def assert_t(b,msg):
 if not b:raise AssertionError(msg)
with zipfile.ZipFile(BASE) as z:
 oldhtml=z.read('santap/index.html').decode();html=(R/'index.html').read_text()
 def source():
  assert_t(hashlib.sha256(BASE.read_bytes()).hexdigest()==EXPECTED,'baseline identity changed')
  assert_t(z.testzip() is None,'baseline CRC')
 check('S510-ST01-baseline-provenance',source)
 def protected():
  files=['santap-v6.js','santap-laporan.js','santap-tab-guard.js','santap-storage-health.js','manifest.webmanifest','design-system/MASTER.md','server-opsional/api/chat.php','server-opsional/api/label.php','server-opsional/api/config.sample.php','server-opsional/api/.htaccess','server-opsional/BACA-SAYA-SERVER.txt','icon.svg']
  for f in files:assert_t((R/f).read_bytes()==z.read('santap/'+f),'protected changed '+f)
 check('S510-ST02-unchanged-clinical-storage-server',protected)
 def html_delta():
  old='<h3>Riwayat pengamatan</h3><div id="obsHistory" aria-live="polite"></div>'
  after='<h3>Riwayat pengamatan</h3>'
  before='<p class="small">Tidak ada entri tidak berarti tidak ada gangguan menelan.'
  idx1=html.index(after);idx2=html.index(before,idx1)
  section=html[idx1:idx2].rstrip('\n')
  source=html[:idx1]+old+"\n"+html[idx2:]
  new_line='<tr><td><b>6.0-beta5.10</b></td><td>Pencarian lokal dan filter kejadian serta status penyampaian pada riwayat pengamatan, termasuk 500 catatan lama tanpa mengubah data.</td></tr>\n'
  assert_t(source.count(new_line)==1,'changelog line count');source=source.replace(new_line,'')
  source=source.replace('beta5.10','beta5.9')
  assert_t(source==oldhtml,'HTML changed beyond intended observation filters and version')
 check('S510-ST03-html-minimal-diff',html_delta)
 def unchanged_ui():
  a=BeautifulSoup(oldhtml,'html.parser');b=BeautifulSoup(html,'html.parser')
  assert_t(str(a.select_one('footer'))==str(b.select_one('footer')).replace('beta5.10','beta5.9'),'footer altered')
  assert_t(len(b.select('footer a'))==18,'footer count changed')
  for sel in ['style','.subnav','.mainnav','.book-bottom']:
   assert_t([str(x) for x in a.select(sel)]==[str(x) for x in b.select(sel)],sel+' changed')
  assert_t(len(b.select('a[href]'))==len(a.select('a[href]')),'nav/URLs changed')
 check('S510-ST04-design-footer-navigation',unchanged_ui)
 def version_only():
  backup=(R/'santap-backup.js').read_text().replace('6.0-beta5.10','6.0-beta5.9')
  assert_t(backup==z.read('santap/santap-backup.js').decode(),'backup format changed')
  sw=(R/'sw.js').read_text().replace('beta5-10','beta5-9')
  assert_t(sw==z.read('santap/sw.js').decode(),'SW changed beyond cache name')
 check('S510-ST05-backup-shell-only-version',version_only)
 def new_contract():
  s=(R/'santap-observasi.js').read_text()
  for token in ["const STORAGE_KEY='pulih_swallowObservations'","const PAGE_SIZE=30",'function filteredRows()','const savedIndex=','save(localStorage,next)',"data-obs-edit=",'data-obs-page']:
   assert_t(token in s,'missing '+token)
  assert_t('fetch(' not in s,'no remote fetch in observation')
  assert_t('localStorage.setItem' not in s,'no new cross-module direct setter')
 check('S510-ST06-observation-contract-local-only',new_contract)
 def html_controls():
  b=BeautifulSoup(html,'html.parser')
  for id in ['obsFilterText','obsFilterEvent','obsFilterReported']:
   assert_t(b.select_one('#'+id) is not None and b.select_one('label[for='+id+']') is not None,id)
  assert_t(b.select_one('#obsFilterText').get('type')=='search','search input')
  assert_t(b.select_one('#obsFilterStatus').get('role')=='status','live status')
  assert_t(b.select_one('#obsFilterClear').get('type')=='button','reset button no submit')
 check('S510-ST07-filter-a11y-and-structure',html_controls)
 def js_lint():
  files=list(R.glob('*.js'))
  for f in files:
   p=subprocess.run(['node','--check',str(f)],capture_output=True,text=True)
   assert_t(p.returncode==0,f.name+' '+p.stderr[:130])
  b=BeautifulSoup(html,'html.parser')
  inline=[tag.text for tag in b.select('script') if not tag.get('src') and not tag.get('type')]
  for js in inline:
   with tempfile.NamedTemporaryFile(suffix='.js',mode='w',encoding='utf8') as f:
    f.write(js);f.flush();p=subprocess.run(['node','--check',f.name],capture_output=True,text=True)
    assert_t(p.returncode==0,p.stderr[:130])
 check('S510-ST08-js-syntax',js_lint)
 def php_lint():
  for f in (R/'server-opsional/api').glob('*.php'):
   p=subprocess.run(['php','-l',str(f)],capture_output=True,text=True)
   assert_t(p.returncode==0,p.stderr[:130])
 check('S510-ST09-php-syntax',php_lint)
 def no_external():
  assert_t(html.count('https://')==oldhtml.count('https://'),'new external link')
  assert_t('santap-shell-v6-beta5-10' in (R/'sw.js').read_text(),'SW cache key')
  assert_t("'./santap-observasi.js'" in (R/'sw.js').read_text(),'SW module')
 check('S510-ST10-no-new-egress-and-cache',no_external)
status=sum(x['status']=='PASS' for x in results)
out={'project_id':'SANTAP','version':'6.0-beta5.10','baseline_sha256':EXPECTED,'environment':'Python static source+zip compare, Node22 JS --check, PHP CLI lint','count':len(results),'passed':status,'tests':results}
(R/'tests/S510_STATIC_RESULTS.json').write_text(json.dumps(out,ensure_ascii=False,indent=2))
print('RESULT',status,'/',len(results));sys.exit(0 if status==len(results) else 1)
