"""S510 test harness: Chromium isolated about:blank, synthetic data only, no application host.
Written independently of candidate implementation; no health records, no external requests.
"""
import json, re, sys
from datetime import datetime, timezone, timedelta
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
DAY=(datetime.now(timezone.utc).date()-timedelta(days=1)).isoformat()
HTML=(ROOT/'index.html').read_text('utf8')
FOR=['santap-storage-health.js','santap-tab-guard.js','santap-v6.js','santap-backup.js','santap-laporan.js','santap-observasi.js']
for name in FOR:
    HTML,count=re.subn(r'<script src="'+re.escape(name)+r'"(?: defer)?></script>',lambda m:'<script>\n'+(ROOT/name).read_text('utf8')+'\n</script>',HTML)
    assert count==1,(name,count)
SHIM="""() => {let m=new Map();window.__s510=m;window.__s510_writes=0;Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem:k=>m.has(k)?m.get(k):null,setItem(k,v){window.__s510_writes++;m.set(k,String(v))},removeItem:k=>m.delete(k),key:i=>[...m.keys()][i]||null,get length(){return m.size}}});}"""

def sample(n):
    return [{'d':DAY,'moment':'saat' if i%2==0 else 'sesudah','event':('batuk','suara','lainnya')[i%3], 'note':f'Record number {i:03d}', 'reported':i%2==0} for i in range(n)]

results=[]
def check(name,fn):
    try:
        fn();results.append({'id':name,'status':'PASS'});print('PASS',name)
    except Exception as e:
        results.append({'id':name,'status':'FAIL','error':str(e)[:500]});print('FAIL',name,repr(e)[:360])

def main():
  with sync_playwright() as p:
    browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    ctx=browser.new_context(viewport={'width':390,'height':820},service_workers='block')
    page=ctx.new_page();page.set_default_timeout(500)
    external=[];errors=[]
    page.route('**/*',lambda route:(external.append(route.request.url),route.abort()))
    page.on('pageerror',lambda e:errors.append(str(e)))
    def init(n=0,raw=None):
        page.goto('about:blank');page.evaluate(SHIM)
        if n:page.evaluate('(rs)=>localStorage.setItem("pulih_swallowObservations",JSON.stringify(rs))',sample(n))
        if raw is not None:page.evaluate('(x)=>localStorage.setItem("pulih_swallowObservations",x)',raw)
        page.set_content(HTML,wait_until='domcontentloaded');page.evaluate("location.hash='#makan'");page.wait_for_timeout(45)
    def history():return page.locator('#obsHistory').inner_text()
    def visible():return page.locator('#obsHistory tbody tr').all_inner_texts()
    def notes():return [r['note'] for r in rows()]
    def snapshot():return page.evaluate('localStorage.getItem("pulih_swallowObservations")')
    def rows():return json.loads(snapshot() or '[]')
    def filt(q=None,event=None,reported=None):
        if q is not None:page.locator('#obsFilterText').fill(q)
        if event is not None:page.locator('#obsFilterEvent').select_option(event)
        if reported is not None:page.locator('#obsFilterReported').select_option(reported)
    def control_ids():return {x:page.locator('#'+x).count() for x in ['obsFilterText','obsFilterEvent','obsFilterReported','obsFilterClear','obsFilterStatus']}
    init(0)
    check('S510-01-controls-labels-accessibility',lambda:(all(v==1 for v in control_ids().values()) and all(page.locator('label[for='+x+']').count()==1 for x in ['obsFilterText','obsFilterEvent','obsFilterReported'])) or (_ for _ in ()).throw(AssertionError(str(control_ids()))))
    check('S510-02-empty-healthy',lambda:('Belum ada pengamatan' in history() and '0 dari 0' in page.locator('#obsFilterStatus').inner_text()) or (_ for _ in ()).throw(AssertionError(history()[:160])))
    init(31)
    def text_case():
        old=snapshot();filt(q='RECORD NUMBER 030');assert len(visible())==1,visible();assert 'Record number 030' in visible()[0];assert old==snapshot()
    check('S510-03-case-insensitive-note-search-no-write',text_case)
    def date_case():
        filt(q=DAY);assert len(visible())==30;assert '31 dari 31' in page.locator('#obsFilterStatus').inner_text();assert page.locator('[data-obs-page="next"]').count()==1
    check('S510-04-search-date',date_case)
    def label_case():
        filt(q='Batuk atau berdeham');assert '11 dari 31' in page.locator('#obsFilterStatus').inner_text(),page.locator('#obsFilterStatus').inner_text();assert len(visible())==11
    check('S510-05-search-event-label',label_case)
    def event_case():
        filt(q='',event='suara');assert len(visible())==10, len(visible());assert all('Suara berubah' in s for s in visible())
    check('S510-06-event-filter',event_case)
    def reported_case():
        filt(event='',reported='yes');assert len(visible())==16,len(visible());assert all('Ditandai sudah disampaikan' in s for s in visible())
    check('S510-07-reported-yes-filter',reported_case)
    def pending_case():
        filt(reported='no');assert len(visible())==15,len(visible());assert all('Belum ditandai' in s for s in visible())
    check('S510-08-reported-no-filter',pending_case)
    def combined_case():
        filt(q='Record number 030',event='batuk',reported='yes');assert len(visible())==1,visible();assert '030' in visible()[0]
        filt(reported='no');assert len(visible())==0 and 'tidak ada catatan yang sesuai' in history().lower(),history()
    check('S510-09-combined-AND-distinct-empty',combined_case)
    def clear_case():
        before=snapshot();writes=page.evaluate('window.__s510_writes');page.locator('#obsFilterClear').click()
        assert page.locator('#obsFilterText').input_value()=='';assert page.locator('#obsFilterEvent').input_value()=='';assert page.locator('#obsFilterReported').input_value()==''
        assert len(visible())==30 and '31 dari 31' in page.locator('#obsFilterStatus').inner_text();assert snapshot()==before and page.evaluate('window.__s510_writes')==writes
    check('S510-10-clear-does-not-save-or-delete',clear_case)
    init(500)
    def filter_pages():
        filt(event='batuk');assert len(visible())==30;assert '167' in history() and 'Halaman 1 dari 6' in history(),history()[-440:];assert page.locator('[data-obs-page="next"]').is_enabled()
        for _ in range(5):page.locator('[data-obs-page="next"]').click()
        assert 'Halaman 6 dari 6' in history();assert len(visible())==17
    check('S510-11-filter-paging-500',filter_pages)
    def change_resets_page():
        before=snapshot();filt(reported='yes');assert 'Halaman 1' in history() or 'Menampilkan 1' in history(),history()[-400:];assert page.evaluate('document.querySelector("#obsHistory tbody tr")!==null');assert snapshot()==before
    check('S510-12-filter-resets-paging',change_resets_page)
    def editing_mapped():
        filt(q='Record number 300',event='batuk',reported='yes')
        assert len(visible())==1,visible();orig=rows()
        page.locator('[data-obs-edit]').click();assert page.locator('#obsNote').input_value()=='Record number 300'
        page.locator('#obsNote').fill('Edited 300 no matching search');page.locator('#obsSave').click()
        nxt=rows();assert nxt[300]['note']=='Edited 300 no matching search';assert sum(x!=y for x,y in zip(orig,nxt))==1
        assert 'tidak ada catatan yang sesuai' in history().lower(),history()
        assert 'filter' in page.locator('#obsStatus').inner_text().lower(),page.locator('#obsStatus').inner_text()
    check('S510-13-edit-original-index-filter-change-notice',editing_mapped)
    def draft_cancel():
        filt(q='Record number 303',event='',reported='');assert len(visible())==1
        old=snapshot();page.locator('[data-obs-edit]').click();page.locator('#obsNote').fill('UNSAVED draft')
        filt(q='Record number 302');assert page.locator('#obsNote').input_value()=='UNSAVED draft';assert snapshot()==old
        page.locator('#obsCancel').click();assert snapshot()==old
    check('S510-14-search-preserves-edit-draft',draft_cancel)
    def delete_filter():
        filt(q='Record number 303',event='batuk',reported='no')
        assert len(visible())==1
        page.evaluate('window.confirm=()=>true');b=rows();page.locator('[data-obs-delete]').click();a=rows()
        assert len(a)==len(b)-1 and a[303]['note']=='Record number 304';assert 'tidak ada catatan yang sesuai' in history().lower()
    check('S510-15-filter-delete-right-index',delete_filter)
    def storage_fail():
        filt(q='Record number 304',event='',reported='')
        b=snapshot();page.locator('[data-obs-edit]').click();page.locator('#obsNote').fill('failure draft')
        page.evaluate('window.__origSet=localStorage.setItem;localStorage.setItem=(k,v)=>{if(k==="pulih_swallowObservations")throw new Error("quota");return window.__origSet(k,v)}')
        page.locator('#obsSave').click();assert snapshot()==b;assert page.locator('#obsNote').input_value()=='failure draft'
        page.evaluate('localStorage.setItem=window.__origSet')
        page.locator('#obsCancel').click()
    check('S510-16-failure-save-protects-existing',storage_fail)
    init(2)
    def note_xss():
        html='<img src=x onerror=alert(1)>'
        page.locator('#obsHistory [data-obs-edit]').first.click();page.locator('#obsNote').fill(html);page.locator('#obsSave').click()
        filt(q='IMG SRC');assert len(visible())==1 and page.locator('#obsHistory img').count()==0
        assert '&lt;img' in page.locator('#obsHistory').inner_html()
    check('S510-17-xss-note-filter-escaped',note_xss)
    init(raw='{not-a-json')
    def damaged():
        before=snapshot();assert 'tidak terbaca' in history().lower()
        assert page.locator('#obsFilterText').get_attribute('readonly') is not None or not page.locator('#obsFilterText').is_enabled()
        page.evaluate('()=>{const e=document.querySelector("#obsFilterText");e.value="batuk";e.dispatchEvent(new Event("input",{bubbles:true}))}')
        assert 'tidak terbaca' in history().lower(),history()
        assert 'bermasalah' in page.locator('#obsFilterStatus').inner_text().lower()
        assert snapshot()==before
    check('S510-18-corrupt-warning-preserved',damaged)
    init(31)
    def visual():
        filt(q='record',event='batuk')
        for m in ('light','dark'):
            page.evaluate('(v)=>document.documentElement.setAttribute("data-theme",v)',m)
            for w in (360,390,768,1440):
                page.set_viewport_size({'width':w,'height':840});page.wait_for_timeout(40)
                assert page.evaluate('document.documentElement.scrollWidth-document.documentElement.clientWidth')<=1,(w,m)
                assert page.locator('#obsFilterText').is_visible()
        page.set_viewport_size({'width':390,'height':840})
        page.evaluate('()=>{const e=document.getElementById("obsFilterText");window.scrollBy(0,e.getBoundingClientRect().top-155)}')
        for theme in ('light','dark'):
            page.evaluate('(t)=>document.documentElement.setAttribute("data-theme",t)',theme)
            page.screenshot(path=str(ROOT/f'tests/S510_FILTER_{theme.upper()}_390.png'),full_page=False)
    check('S510-19-responsive-light-dark',visual)
    check('S510-20-no-uncaught-script-errors',lambda:not errors or (_ for _ in ()).throw(AssertionError(str(errors[:3]))))
    browser.close()
  r={'project_id':'SANTAP','candidate':'v6.0-beta5.10','environment':'Chromium headless about:blank, authored HTML + inspected app JS; no external services; synthetic localStorage','count':len(results),'passed':sum(x['status']=='PASS' for x in results),'tests':results,'network_attempts_blocked':len(external)}
  (ROOT/'tests/S510_BROWSER_RESULTS.json').write_text(json.dumps(r,ensure_ascii=False,indent=2),encoding='utf8')
  print('RESULT',r['passed'],'/',r['count'])
  return r['passed']==r['count']
if __name__=='__main__':sys.exit(0 if main() else 1)
