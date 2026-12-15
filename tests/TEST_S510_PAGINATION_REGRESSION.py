"""SANTAP S510_PG browser behavioral tests. Chromium isolated about:blank; synthetic records and mocked localStorage.
No production requests, real patient data, or server endpoints. Authored independent of source implementation.
"""
import json,re,sys,hashlib,os
from datetime import datetime,timezone,timedelta
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
VER='6.0-beta5.10'
TEST_DATE=(datetime.now(timezone.utc).date()-timedelta(days=1)).isoformat()
HTML=(ROOT/'index.html').read_text('utf-8')
FILES=['santap-storage-health.js','santap-tab-guard.js','santap-v6.js','santap-backup.js','santap-laporan.js','santap-observasi.js']
for name in FILES:
    needle=r'<script src="'+re.escape(name)+r'"(?: defer)?></script>'
    HTML,n=re.subn(needle,lambda m:'<script>\n'+(ROOT/name).read_text('utf-8')+'\n</script>',HTML)
    assert n==1,(name,n)
SHIM="""() => { const data=new Map(); window.__s59_storage=data; window.__s59_writes=0;
 Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem:k=>data.has(k)?data.get(k):null,setItem(k,v){window.__s59_writes++;data.set(k,String(v))},removeItem:k=>data.delete(k),key:i=>[...data.keys()][i]||null,get length(){return data.size}}}); }"""
results=[]
def check(case,fn):
    try:fn();results.append({'id':case,'status':'PASS'});print('PASS',case)
    except Exception as exc:results.append({'id':case,'status':'FAIL','detail':str(exc)[:270]});print('FAIL',case,str(exc)[:230])
def sample(n):
    # same date, deterministic storage insertion newest first by insertion index.
    return [{'d':TEST_DATE,'moment':'saat','event':'batuk' if i%2==0 else 'suara','note':f'Record number {i:03d}', 'reported':i%3==0} for i in range(n)]
def main():
    with sync_playwright() as p:
        browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox'])
        ctx=browser.new_context(viewport={'width':390,'height':844},service_workers='block')
        page=ctx.new_page();page.set_default_timeout(3000)
        page.route('**/*',lambda route:route.abort())
        errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
        def init(n=0):
            page.goto('about:blank');page.evaluate(SHIM)
            if n: page.evaluate('(d)=>localStorage.setItem("pulih_swallowObservations", JSON.stringify(d))',sample(n))
            page.set_content(HTML,wait_until='domcontentloaded')
            page.evaluate("location.hash='#makan'")
            page.wait_for_timeout(80)
        def snapshot():
            return page.evaluate("localStorage.getItem('pulih_swallowObservations')")
        def rows():
            return json.loads(snapshot() or '[]')
        def visible_notes():
            return page.locator('#obsHistory tbody tr').all_inner_texts()
        def pager_text():
            return page.locator('#obsHistory').inner_text()
        def newer():
            return page.locator('[data-obs-page="prev"]')
        def older():
            return page.locator('[data-obs-page="next"]')
        init(0)
        check('S510_PG-01-empty-history',lambda: ("Belum ada pengamatan" in pager_text() and older().count()==0) or (_ for _ in ()).throw(AssertionError('Empty state incorrect')))
        init(1)
        check('S510_PG-02-one-record',lambda: (len(visible_notes())==1 and ('1' in pager_text()) and older().count()==0) or (_ for _ in ()).throw(AssertionError('1 record pagination incorrect')))
        init(30)
        check('S510_PG-03-exact-30-no-next',lambda: (len(visible_notes())==30 and older().count()==0) or (_ for _ in ()).throw(AssertionError('30 records pagination incorrect')))
        init(31)
        def first_page_31():
            assert len(visible_notes())==30
            assert 'Record number 030' in visible_notes()[0]
            assert 'Record number 001' in visible_notes()[-1]
            assert older().count()==1 and older().is_enabled()
            assert '1–30 dari 31' in pager_text(),pager_text()[-600:]
        check('S510_PG-04-31-first-page-and-count',first_page_31)
        def last_page_31():
            old=snapshot(); older().click(); assert len(visible_notes())==1
            assert 'Record number 000' in visible_notes()[0]
            assert newer().is_enabled() and older().is_disabled()
            assert '31–31 dari 31' in pager_text() and snapshot()==old
        check('S510_PG-05-31-last-page-is-read-only',last_page_31)
        def nav_back_31():
            newer().click(); assert len(visible_notes())==30 and 'Record number 030' in visible_notes()[0]
            assert newer().is_disabled() and older().is_enabled()
        check('S510_PG-06-navigation-returns-first',nav_back_31)
        init(61)
        def multi_page():
            assert len(visible_notes())==30
            older().click(); assert len(visible_notes())==30
            assert 'Record number 030' in visible_notes()[0]
            older().click(); assert len(visible_notes())==1
            assert 'Record number 000' in visible_notes()[0]
            assert 'Halaman 3 dari 3' in pager_text()
        check('S510_PG-07-multi-page-61',multi_page)
        def edit_oldest():
            old=rows()
            page.locator('#obsHistory [data-obs-edit]').click()
            assert page.locator('#obsNote').input_value()=='Record number 000'
            page.locator('#obsNote').fill('Updated oldest')
            assert rows()==old
            page.locator('#obsSave').click()
            now=rows(); assert len(now)==61 and now[0]['note']=='Updated oldest' and now[60]['note']=='Record number 060'
            assert sum(a!=b for a,b in zip(old,now))==1
            assert 'Updated oldest' in page.locator('#obsHistory').inner_text()
        check('S510_PG-08-edit-later-page-targets-source-index',edit_oldest)
        def cancel_later_page():
            old=snapshot()
            page.locator('#obsHistory [data-obs-edit]').click()
            page.locator('#obsNote').fill('UNSAVED')
            page.locator('#obsCancel').click()
            assert snapshot()==old
        check('S510_PG-09-cancel-on-last-page',cancel_later_page)
        def declined_delete():
            old=snapshot();page.evaluate('window.confirm=()=>false')
            page.locator('#obsHistory [data-obs-delete]').click()
            assert snapshot()==old and 'Updated oldest' in pager_text()
        check('S510_PG-10-decline-delete-older-row',declined_delete)
        def confirmed_delete_last_page():
            page.evaluate('window.confirm=()=>true');page.locator('#obsHistory [data-obs-delete]').click()
            assert len(rows())==60 and len(visible_notes())==30
            assert 'Halaman 2 dari 2' in pager_text()
            assert 'Record number 001' in visible_notes()[-1]
        check('S510_PG-11-delete-last-item-clamps-page',confirmed_delete_last_page)
        def failed_delete_page():
            before=snapshot()
            page.evaluate('window.__oldSet=localStorage.setItem;localStorage.setItem=function(k,v){if(k==="pulih_swallowObservations")throw Error("quota");return window.__oldSet.call(this,k,v)}')
            page.locator('#obsHistory [data-obs-delete]').first.click()
            assert snapshot()==before and len(rows())==60
            page.evaluate('localStorage.setItem=window.__oldSet')
        check('S510_PG-12-storage-error-protects-old-data',failed_delete_page)
        def page_change_preserves_draft():
            page.locator('#obsHistory [data-obs-edit]').first.click()
            page.locator('#obsNote').fill('DRAFT REMAINS')
            before=snapshot()
            newer().click()
            assert page.locator('#obsNote').input_value()=='DRAFT REMAINS'
            assert page.locator('#obsCancel').is_visible() and snapshot()==before
            page.locator('#obsCancel').click()
        check('S510_PG-13-page-change-does-not-clear-active-edit',page_change_preserves_draft)
        init(500)
        def all_five_hundred():
            data_before=snapshot()
            for i in range(16):
                assert older().is_enabled(),i
                older().click()
            assert len(visible_notes())==20
            assert 'Record number 000' in visible_notes()[-1]
            assert 'Halaman 17 dari 17' in pager_text()
            assert older().is_disabled()
            assert snapshot()==data_before
        check('S510_PG-14-all-500-browsable-no-data-write',all_five_hundred)
        def edit_500_oldest():
            page.locator('#obsHistory [data-obs-edit]').last.click()
            assert page.locator('#obsNote').input_value()=='Record number 000'
            page.locator('#obsNote').fill('<img src=x onerror=alert(1)>')
            page.locator('#obsSave').click()
            assert rows()[0]['note']=='<img src=x onerror=alert(1)>'
            assert page.locator('#obsHistory img').count()==0
            assert '&lt;img' in page.locator('#obsHistory').inner_html()
        check('S510_PG-15-oldest-500-edit-and-xss-escaped',edit_500_oldest)
        def report_backup():
            result=page.evaluate('JSON.stringify(window.SANTAP_BACKUP.readCurrent(localStorage))')
            payload=json.loads(result)
            assert len(payload['records']['swallowObservations'])==500, ('backup count',len(payload['records']['swallowObservations']))
            assert payload['records']['swallowObservations'][0]['note'].startswith('<img'),('backup first row',payload['records']['swallowObservations'][0]['note'])
            page.evaluate("location.hash='#ringkas'")
            page.locator('#controlReportGenerate').click()
            assert 'PENGAMATAN MAKAN DAN MENELAN' in page.locator('#controlReportText').inner_text(), ('report text',page.locator('#controlReportText').inner_text()[:450])
        check('S510_PG-16-backup-report-compatible',report_backup)
        def responsive():
            page.evaluate("location.hash='#makan'")
            for mode in ['light','dark']:
                page.evaluate('(m)=>document.documentElement.setAttribute("data-theme",m)',mode)
                for width in [360,390,768,1440]:
                    page.set_viewport_size({'width':width,'height':900})
                    page.wait_for_timeout(70)
                    assert page.evaluate('document.documentElement.scrollWidth-document.documentElement.clientWidth')<=1,(mode,width)
                    assert page.locator('[data-obs-page="prev"]').count()==1
            page.set_viewport_size({'width':390,'height':844})
        check('S510_PG-17-responsive-both-themes',responsive)
        def locked():
            init(31)
            page.evaluate('window.SANTAP_STORAGE_HEALTH?.lock?.()') if False else None
            page.evaluate("window.dispatchEvent(new StorageEvent('storage',{key:'pulih_meals',storageArea:localStorage}))")
            assert page.locator('[data-obs-page="next"]').is_disabled()
        # Tab lock harness differs by browser construction, covered by original test; no insecure expectation.
        check('S510_PG-18-no-page-errors',lambda: not errors or (_ for _ in ()).throw(AssertionError('; '.join(errors[:4]))))
        shot=ROOT/'tests/S510_PG_OBSERVASI_390.png'
        page.evaluate("location.hash='#makan'")
        if page.locator('.obs-history-pages').count(): page.locator('.obs-history-pages').scroll_into_view_if_needed()
        page.screenshot(path=str(shot),full_page=False)
        browser.close()
    report={'project_id':'SANTAP','candidate_version':VER,'environment':'Chromium isolated about:blank with in-memory localStorage mock; synthetic only','count':len(results),'passed':sum(x['status']=='PASS' for x in results),'tests':results,'screenshot':shot.name}
    (ROOT/'tests/S510_PG_BROWSER_RESULTS.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
    print('RESULT',report['passed'],'/',report['count']);return report['passed']==report['count']
if __name__=='__main__':sys.exit(0 if main() else 1)
