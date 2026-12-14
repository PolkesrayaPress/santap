"""Synthetic DOM/browser contract tests for SANTAP S58, authored for this change.
Uses Chromium isolated about:blank, no production origin or patient records.
"""
import json, re, os, hashlib, sys
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
RESULT=ROOT/'tests/S58_BROWSER_RESULTS.json'
FILES=['santap-storage-health.js','santap-tab-guard.js','santap-v6.js','santap-backup.js','santap-laporan.js','santap-observasi.js']
html=(ROOT/'index.html').read_text()
for f in FILES:
    pat=r'<script src="'+re.escape(f)+r'"(?: defer)?></script>'
    html,n=re.subn(pat,lambda m:'<script>\n'+(ROOT/f).read_text()+'\n</script>',html)
    assert n==1,(f,n)
SHIM="""() => { const data=new Map();window.__S58_storage=data;
 Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem:k=>data.has(k)?data.get(k):null,setItem(k,v){data.set(k,String(v))},removeItem:k=>data.delete(k),key:i=>[...data.keys()][i]||null,get length(){return data.size}}}); }"""
results=[]
def case(name,fn):
    try: fn();results.append({'id':name,'status':'PASS'});print('PASS',name)
    except Exception as e: results.append({'id':name,'status':'FAIL','detail':repr(e)[:450]});print('FAIL',name,repr(e))

def main():
 with sync_playwright() as p:
    browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    context=browser.new_context(viewport={'width':390,'height':844},service_workers='block')
    page=context.new_page();page.set_default_timeout(4000);page.route('**/*',lambda r:r.abort())
    errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    def reset(seed=None):
        page.goto('about:blank');page.evaluate(SHIM)
        if seed: page.evaluate('d=>{for(const [k,v] of Object.entries(d))localStorage.setItem(k,v)}',seed)
        page.set_content(html,wait_until='domcontentloaded');page.evaluate("location.hash='#makan'")
        page.wait_for_timeout(60)
    def data():
        raw=page.evaluate("localStorage.getItem('pulih_swallowObservations')")
        return json.loads(raw) if raw else []
    def add(event='batuk',note='Catatan asli'):
        page.locator('#obsMoment').select_option('saat');page.locator('#obsEvent').select_option(event);page.locator('#obsNote').fill(note);page.locator('#obsSave').click()
    reset()
    case('S58-01-inputs-edit-mode-available',lambda: (page.locator('[data-obs-edit]').count()==0 and page.locator('#obsCancel').count()==1) or (_ for _ in ()).throw(AssertionError('cancel button missing')))
    def edit_flow():
        add('batuk','Catatan asli');assert len(data())==1
        snap=data();page.locator('[data-obs-edit]').first.click();assert page.locator('#obsNote').input_value()=='Catatan asli';assert page.locator('#obsCancel').is_visible();assert data()==snap
        page.locator('#obsNote').fill('Catatan dikoreksi');page.locator('#obsEvent').select_option('suara');page.locator('#obsSave').click();assert len(data())==1 and data()[0]['note']=='Catatan dikoreksi' and data()[0]['event']=='suara'
        assert page.locator('#obsCancel').is_hidden();assert page.locator('#obsSave').inner_text()=='Simpan pengamatan'
    case('S58-02-edit-commit-replaces-one',edit_flow)
    def cancel_flow():
        before=data();page.locator('[data-obs-edit]').first.click();page.locator('#obsNote').fill('Teks tidak disimpan');page.locator('#obsCancel').click();assert data()==before
        assert page.locator('#obsNote').input_value()=='' and page.locator('#obsCancel').is_hidden()
    case('S58-03-cancel-preserves-record',cancel_flow)
    def invalid_edit():
        before=data();page.locator('[data-obs-edit]').first.click();page.locator('#obsDate').fill('2100-01-01');page.locator('#obsSave').click();assert data()==before and page.locator('#obsCancel').is_visible()
        page.locator('#obsCancel').click()
    case('S58-04-invalid-edit-no-write',invalid_edit)
    def failed_edit():
        before=data();page.locator('[data-obs-edit]').first.click();page.evaluate("window.__oldSet=localStorage.setItem;localStorage.setItem=function(k,v){if(k==='pulih_swallowObservations')throw Error('quota');return window.__oldSet.call(this,k,v)}");page.locator('#obsNote').fill('gagal');page.locator('#obsSave').click();assert data()==before and page.locator('#obsCancel').is_visible();assert 'Tidak tersimpan' in page.locator('#obsStatus').inner_text()
        page.evaluate('localStorage.setItem=window.__oldSet');page.locator('#obsCancel').click()
    case('S58-05-quota-failure-preserves-record',failed_edit)
    def do_delete(allow):
        page.evaluate('yes=>{window.__S58ConfirmCalls=0;window.confirm=()=>{window.__S58ConfirmCalls++;return yes}}',allow)
        page.locator('[data-obs-delete]').first.click();assert page.evaluate('window.__S58ConfirmCalls')==1
    def reject_delete():
        snap=data();do_delete(False);assert data()==snap and len(data())==1
    case('S58-06-delete-reject-preserves-record',reject_delete)
    def accept_delete():
        do_delete(True);assert data()==[] and page.locator('[data-obs-edit]').count()==0
    case('S58-07-delete-confirm-commits',accept_delete)
    def failed_delete():
        add('tersedak','Tetap ada');snap=data();page.evaluate("window.__oldSet=localStorage.setItem;localStorage.setItem=function(k,v){if(k==='pulih_swallowObservations')throw Error('quota');return window.__oldSet.call(this,k,v)};window.confirm=()=>true");page.locator('[data-obs-delete]').first.click();assert data()==snap;page.evaluate('localStorage.setItem=window.__oldSet')
    case('S58-08-delete-quota-failure-preserves-record',failed_delete)
    def legacy_seed():
        today=page.locator('#obsDate').input_value()
        reset({'pulih_swallowObservations':json.dumps([{'d':today,'moment':'saat','event':'batuk','note':'Sebelum dikoreksi','reported':False}])})
        assert page.locator('[data-obs-edit]').count()==1
        page.locator('[data-obs-edit]').click();page.locator('#obsNote').fill('Diperbaiki');page.locator('#obsSave').click();assert data()[0]['note']=='Diperbaiki'
    case('S58-09-beta57-record-editable',legacy_seed)
    def report_matches():
        page.evaluate("location.hash='#ringkas'");page.locator('#controlReportGenerate').click();content=page.locator('#controlReportText').inner_text();assert 'Diperbaiki' in content and 'Sebelum dikoreksi' not in content
    case('S58-10-report-picks-correction',report_matches)
    def backup_matches():
        snapshot=page.evaluate("JSON.stringify(window.SANTAP_BACKUP.readCurrent(localStorage))");d=json.loads(snapshot);assert d['records']['swallowObservations'][0]['note']=='Diperbaiki'; assert d['appVersion']=='6.0-beta5.8'
    case('S58-11-backup-sees-correction',backup_matches)
    def escape():
        page.evaluate("location.hash='#makan'");page.locator('[data-obs-edit]').click();page.locator('#obsNote').fill('<img src=x onerror=alert(1)>');page.locator('#obsSave').click();assert page.locator('#obsHistory img').count()==0 and '&lt;img' in page.locator('#obsHistory').inner_html()
    case('S58-12-escaped-html-in-edit',escape)
    def past_date_preserved():
        page.locator('[data-obs-edit]').click();page.locator('#obsDate').fill('2026-01-01');page.evaluate("window.dispatchEvent(new Event('santap:day-changed'))");assert page.locator('#obsDate').input_value()=='2026-01-01';page.locator('#obsCancel').click()
    case('S58-13-edit-date-not-overwritten',past_date_preserved)
    def locked():
        today=page.locator('#obsDate').input_value();reset({'pulih_swallowObservations':'{bad JSON'})
        assert page.locator('#storageHealthWarning').is_visible() and page.locator('#obsSave').is_disabled()
        assert page.evaluate("localStorage.getItem('pulih_swallowObservations')")=='{bad JSON'
    case('S58-14-corrupt-locked',locked)
    def responsive_theme():
        reset({'pulih_swallowObservations':json.dumps([{'d':'2026-12-01','moment':'saat','event':'batuk','note':'data sintetis','reported':False}])})
        for mode in ['light','dark']:
          page.evaluate("mode=>document.documentElement.setAttribute('data-theme',mode)",mode)
          for width in [360,390,768,1440]:
            page.set_viewport_size({'width':width,'height':900});page.wait_for_timeout(100)
            assert page.evaluate('document.documentElement.scrollWidth-document.documentElement.clientWidth')<=1,(mode,width)
            assert page.locator('[data-obs-edit]').count()==1
        page.set_viewport_size({'width':390,'height':844})
    case('S58-15-responsive-light-dark',responsive_theme)
    case('S58-16-no-uncaught-js',lambda: not errors or (_ for _ in ()).throw(AssertionError(str(errors))))
    screenshot=ROOT/'tests/S58_EDIT_390.png';page.screenshot(path=str(screenshot),full_page=True)
    browser.close()
 RESULT.write_text(json.dumps({'project_id':'SANTAP','candidate_version':'6.0-beta5.8','runtime':'Chromium local synthetic about:blank, no HTTPS, localStorage mocked','passed':sum(r['status']=='PASS' for r in results),'total':len(results),'cases':results},ensure_ascii=False,indent=2))
 print('RESULT',sum(r['status']=='PASS' for r in results),'/',len(results))
 return all(r['status']=='PASS' for r in results)
if __name__=='__main__':sys.exit(0 if main() else 1)
