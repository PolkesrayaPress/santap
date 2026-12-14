"""SANTAP beta5.7 synthetic browser tests, intercepted origin, no network calls. """
from pathlib import Path
from playwright.sync_api import sync_playwright
import json, traceback
ROOT=Path(__file__).parents[1]
results=[]
def case(id, fn):
    try:
        note=fn() or 'ok'
        results.append({'id':id,'status':'PASS','note':str(note)})
        print('PASS',id,note)
    except Exception as ex:
        results.append({'id':id,'status':'FAIL','note':str(ex)[:450]})
        print('FAIL',id,str(ex)[:450]);traceback.print_exc()

def compiled_html():
    # Synthetic DOM rendering only: embed reviewed candidate JS in original order.
    html=(ROOT/'index.html').read_text()
    import re
    for js in ('santap-storage-health.js','santap-tab-guard.js','santap-v6.js','santap-backup.js','santap-laporan.js','santap-observasi.js'):
        fragment=re.compile(r'<script src="'+re.escape(js)+r'"(?: defer)?></script>')
        html,n=fragment.subn(lambda m:'<script>\n'+(ROOT/js).read_text()+'\n</script>',html)
        assert n==1,(js,n)
    return html
HTML=compiled_html()
SHIM="""() => {const data=new Map();window.__syntheticData=data;Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem:k=>data.has(k)?data.get(k):null,setItem(k,v){data.set(k,String(v))},removeItem:k=>data.delete(k),key:i=>[...data.keys()][i]||null,get length(){return data.size}}})}"""
def render(page):
    page.set_content(HTML,wait_until='domcontentloaded',timeout=8000);page.wait_for_timeout(80)

def main():
    with sync_playwright() as p:
        b=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox'])
        context=b.new_context(viewport={'width':390,'height':844},service_workers='block')
        page=context.new_page();page.set_default_timeout(3000);page.route('**/*',lambda r:r.abort());page.evaluate(SHIM);errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        render(page);page.evaluate("location.hash='#makan'")
        page.wait_for_timeout(550)
        case('S57-B01-form-render',lambda: (page.locator('#obsDate').count()==1 and page.locator('#observasiMakan').is_visible()) or (_ for _ in ()).throw(AssertionError('form missing')))
        case('S57-B02-no-page-js-error',lambda: not errors or (_ for _ in ()).throw(AssertionError(str(errors))))
        def invalid():
            page.locator('#obsSave').click()
            assert 'Belum disimpan' in page.locator('#obsStatus').inner_text()
            assert page.evaluate("localStorage.getItem('pulih_swallowObservations')") is None
        case('S57-B03-invalid-input-rejected',invalid)
        def valid():
            page.locator('#obsMoment').select_option('saat');page.locator('#obsEvent').select_option('batuk')
            page.locator('#obsNote').fill('<img src=x onerror=alert(1)>')
            page.locator('#obsReported').check();page.locator('#obsSave').click()
            assert 'tersimpan' in page.locator('#obsStatus').inner_text()
            assert len(page.evaluate("JSON.parse(localStorage.getItem('pulih_swallowObservations'))"))==1
        case('S57-B04-add-persist',valid)
        def safe_render():
            h=page.locator('#obsHistory').inner_html();assert '&lt;img' in h and '<img' not in h
            assert page.locator('#obsHistory img').count()==0
        case('S57-B05-note-html-escaped',safe_render)
        def report():
            render(page);page.evaluate("location.hash='#ringkas'");page.locator('#controlPeriod').select_option('7')
            page.locator('#controlReportGenerate').click();s=page.locator('#controlReportText').inner_text()
            assert 'PENGAMATAN MAKAN DAN MENELAN' in s and 'Batuk/berdeham' in s
        case('S57-B06-reports-ui',report)
        def persistence():
            render(page);page.evaluate("location.hash='#makan'")
            assert 'Batuk atau berdeham' in page.locator('#obsHistory').inner_text()
            assert page.locator('#obsReported').is_checked()==False
        case('S57-B07-page-reload-persist',persistence)
        def deletion():
            page.locator('[data-obs-delete]').first.click()
            assert json.loads(page.evaluate("localStorage.getItem('pulih_swallowObservations')"))==[]
            assert 'Belum ada pengamatan tercatat' in page.locator('#obsHistory').inner_text()
        case('S57-B08-delete-by-index',deletion)
        def failing_storage():
            page.evaluate("() => { const old=localStorage.setItem; localStorage.setItem=function(k,v){if(k==='pulih_swallowObservations')throw Error('quota');return old.call(this,k,v)} }")
            page.locator('#obsMoment').select_option('saat');page.locator('#obsEvent').select_option('tersedak');page.locator('#obsSave').click()
            assert 'Tidak tersimpan' in page.locator('#obsStatus').inner_text()
            assert json.loads(page.evaluate("localStorage.getItem('pulih_swallowObservations')"))==[]
        case('S57-B09-failed-save-no-success',failing_storage)
        def day_bounds():
            maxdate=page.locator('#obsDate').get_attribute('max');assert maxdate and len(maxdate)==10
            page.locator('#obsDate').fill('2100-01-01')
            page.locator('#obsSave').click()
            assert 'Belum disimpan' in page.locator('#obsStatus').inner_text()
        case('S57-B10-future-date-rejected',day_bounds)
        def reset_storage_patch():
            page.evaluate("() => {localStorage.setItem=(k,v)=>window.__syntheticData.set(k,String(v))}");render(page);page.evaluate("location.hash='#makan'") # remove injected quota failure
            page.locator('#obsMoment').select_option('saat');page.locator('#obsEvent').select_option('menolak');page.locator('#obsSave').click()
            assert len(page.evaluate("JSON.parse(localStorage.getItem('pulih_swallowObservations'))"))==1
            render(page);page.evaluate("location.hash='#ringkas'")
            page.locator('#wipe').click();page.locator('#wipe').click()
            assert page.evaluate("localStorage.getItem('pulih_swallowObservations')") is None
        case('S57-B11-delete-all-covers-observation',reset_storage_patch)
        def corrupted():
            context2=b.new_context(viewport={'width':390,'height':844},service_workers='block')
            q=context2.new_page();q.set_default_timeout(3000);q.route('**/*',lambda r:r.abort());q.evaluate(SHIM)
            q.evaluate("localStorage.setItem('pulih_swallowObservations','[{oops]')")
            render(q);q.evaluate("location.hash='#makan'")
            assert q.locator('#storageHealthWarning').is_visible()
            assert q.locator('#obsSave').is_disabled()
            assert q.evaluate("localStorage.getItem('pulih_swallowObservations')")=='[{oops]'
            q.close();context2.close()
        case('S57-B12-corrupt-locks-form',corrupted)
        def tampered_shape():
            c=b.new_context(viewport={'width':390,'height':844},service_workers='block')
            q=c.new_page();q.set_default_timeout(3000);q.route('**/*',lambda r:r.abort());q.evaluate(SHIM)
            q.evaluate("localStorage.setItem('pulih_swallowObservations', JSON.stringify([{d:'2026-12-01',moment:'saat',event:'aman',note:'x',reported:false}]))")
            render(q);q.evaluate("location.hash='#makan'")
            assert q.locator('#storageHealthWarning').is_visible()
            assert q.locator('#obsSave').is_disabled()
            q.close();c.close()
        case('S57-B13-tampered-record-locks-form',tampered_shape)
        def lightdark():
            render(page);page.evaluate("location.hash='#makan'")
            page.locator('#menuBtn').click()
            page.locator('#themeBtn').click()
            assert page.locator('#observasiMakan').is_visible()
            page.locator('#themeBtn').click()
        case('S57-B14-both-modes-form-visible',lightdark)
        def widths():
            for width in [360,390,768,1440]:
                page.set_viewport_size({'width':width,'height':900});page.wait_for_timeout(160)
                w=page.evaluate('document.documentElement.scrollWidth-document.documentElement.clientWidth')
                assert w<=1,(width,w)
            page.set_viewport_size({'width':390,'height':844})
        case('S57-B15-responsive-no-overflow',widths)
        page.screenshot(path=str(ROOT/'tests/S57_OBSERVASI_390.png'),full_page=True)
        b.close()
    output={'project_id':'SANTAP','candidate_version':'6.0-beta5.7','environment':'Chromium 144 / about:blank DOM with in-memory storage mock, synthetic data (not origin/PWA)','cases':results,'passed':sum(x['status']=='PASS' for x in results),'failed':sum(x['status']=='FAIL' for x in results)}
    (ROOT/'tests/S57_BROWSER_RESULTS.json').write_text(json.dumps(output,indent=2,ensure_ascii=False))
    print('RESULT:',output['passed'],'/',len(results))
    if output['failed']:raise SystemExit(1)
if __name__=='__main__':main()
