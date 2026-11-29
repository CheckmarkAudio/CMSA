from playwright.sync_api import sync_playwright
URL = 'file:///workspace/cmsa-sheet-viewer-portal/prototype-site/index.html'
import sys
if len(sys.argv) > 1: URL = sys.argv[1]
errs = []; ok = []
def check(name, cond): ok.append((name, bool(cond)))
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    ctx = b.new_context(viewport={'width': 1440, 'height': 900}); pg = ctx.new_page()
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and '401' not in m.text else None)
    pg.goto(URL); pg.evaluate('localStorage.clear()'); pg.reload(); pg.wait_for_selector('text=Hi Jamie')
    check('root -> /learn', '#/learn' in pg.url)
    pg.get_by_role('button', name='Continue').first.click(); pg.wait_for_timeout(300)
    check('continue opens 1.4', '/learn/all/4/cover' in pg.url)
    pg.keyboard.press('ArrowRight'); pg.wait_for_timeout(200); check('arrow -> watch', pg.url.endswith('/watch'))
    pg.keyboard.press('ArrowRight'); pg.wait_for_timeout(200); check('arrow -> read', pg.url.endswith('/read'))
    # zoom
    pg.get_by_role('button', name='Zoom in').first.click(); pg.wait_for_timeout(100)
    check('zoom label 110%', pg.locator('text=110%').count() > 0)
    pg.keyboard.press('0'); pg.wait_for_timeout(100); check('zoom reset', pg.locator('button[aria-label="Reset zoom"]', has_text='Fit').count() == 1)
    # passage highlight by selection
    pg.evaluate("""() => { const p = document.querySelector('p[data-hl]'); const tn = p.firstChild; const r = document.createRange(); r.setStart(tn, 0); r.setEnd(tn, 14); const s = getSelection(); s.removeAllRanges(); s.addRange(r); }""")
    pg.wait_for_selector('text=Save passage', timeout=3000); pg.get_by_role('button', name='Save passage').click(); pg.wait_for_timeout(200)
    check('passage highlighted', pg.locator('mark.hl').count() >= 2)
    # saved list includes new passage; collection create
    pg.goto(URL + '#/learn/saved'); pg.wait_for_timeout(300)
    check('saved count 6', pg.locator('a[href*="/learn/saved/"]').count() == 6)
    pg.get_by_role('button', name='New collection').click(); pg.get_by_label('Collection name').fill('Exam notes'); pg.keyboard.press('Enter'); pg.wait_for_timeout(300)
    check('collection created + opened', 'col-' in pg.url and pg.locator('h1', has_text='Exam notes').count() == 1)
    pg.goto(URL + '#/learn/saved'); pg.wait_for_timeout(300)
    pg.get_by_role('button', name='Collections').first.click(); pg.get_by_role('checkbox', name='Exam notes').click(); pg.wait_for_timeout(200); pg.keyboard.press('Escape')
    pg.goto(URL + '#/learn/saved'); pg.wait_for_timeout(300)
    check('collection chip shows 1', pg.locator('button.chip', has_text='Exam notes').count() == 1 and '1' in pg.locator('button.chip', has_text='Exam notes').inner_text())
    # facet filter + saved filter
    pg.goto(URL + '#/learn/all'); pg.wait_for_timeout(300)
    pg.get_by_role('button', name='To do').click(); pg.get_by_role('checkbox', name='Test').check(); pg.get_by_role('button', name='Done', exact=True).click(); pg.wait_for_timeout(200)
    n = pg.locator('a[href*="/learn/all/"]').count(); check('filter narrows list', 0 < n < 24)
    pg.get_by_role('button', name='Save filter').click(); pg.get_by_label('Filter name').fill('Tests left'); pg.keyboard.press('Enter'); pg.wait_for_timeout(200)
    check('saved filter in sidebar', pg.locator('text=Tests left').count() >= 1)
    pg.get_by_role('textbox', name='Search').fill('zzzz'); pg.wait_for_timeout(200); check('search no match', pg.locator('text=No match').count() == 1)
    pg.get_by_role('textbox', name='Search').fill('')
    # select several -> collection
    pg.get_by_role('button', name='Select').click(); pg.locator('button[aria-pressed]').filter(has_text='Hooks').first.click() if False else None
    # moment bookmark on Watch
    pg.goto(URL + '#/learn/all/4/watch?t=200'); pg.wait_for_timeout(400)
    pg.get_by_role('button', name='Save this moment').click(); pg.wait_for_timeout(150)
    check('moment toggled on', pg.locator('button[aria-label="Save this moment"][aria-pressed="true"]').count() == 1)
    # theme persistence
    pg.get_by_role('button', name='Settings').click(); pg.get_by_role('radio', name='Warm paper').click(); pg.keyboard.press('Escape'); pg.wait_for_timeout(100)
    check('theme attr', pg.evaluate("document.documentElement.dataset.theme") == 'paper')
    pg.reload(); pg.wait_for_timeout(500); check('theme persists', pg.evaluate("document.documentElement.dataset.theme") == 'paper')
    check('bookmarks persist', pg.evaluate("JSON.parse(localStorage.getItem('cmsa.saved.v1')).bookmarks.length") >= 7)
    pg.get_by_role('button', name='Settings').click(); pg.get_by_role('radio', name='Workbook').click(); pg.keyboard.press('Escape')
    # tools: new-tab links and embed
    links = pg.locator('a[href*="chatgpt.site"]'); check('patch lab link new tab', links.count() >= 1 and links.first.get_attribute('target') == '_blank')
    check('no accountant link', pg.locator('a[href*="accountant"]').count() == 0 and pg.locator('text=Accountant').count() == 0)
    pg.goto(URL + '#/learn/all/4/lab'); pg.wait_for_timeout(300)
    check('lab page has patch lab card', pg.locator('article a[href*="patch-lab"]').count() == 1)
    pg.locator('article button[aria-label="View Patch Lab here"]').click(); pg.wait_for_timeout(4000)
    check('embedded iframe', pg.locator('iframe[title="Patch Lab"]').count() == 1)
    fr = [f for f in pg.frames if 'patch-lab' in f.url]; check('iframe loaded patch lab frame', len(fr) >= 1)
    # focus
    pg.goto(URL + '#/learn/all/4/watch'); pg.wait_for_timeout(300)
    pg.keyboard.press('f'); pg.wait_for_timeout(200); check('focus hides library', not pg.locator('.viewer-library').is_visible())
    pg.keyboard.press('Escape'); pg.wait_for_timeout(200); check('esc shows library', pg.locator('.viewer-library').is_visible())
    # continuous mode
    pg.goto(URL + '#/learn/all/4/cover'); pg.wait_for_timeout(300)
    pg.get_by_role('button', name='View', exact=True).click(); pg.get_by_role('radio', name='Continuous').click(); pg.wait_for_timeout(300); pg.keyboard.press('Escape')
    check('continuous renders pages', pg.locator('section[data-page]').count() == 6)
    pg.get_by_role('button', name='View', exact=True).click(); pg.get_by_role('radio', name='Single page').click(); pg.keyboard.press('Escape')
    # test submit
    pg.goto(URL + '#/learn/all/4/test'); pg.wait_for_timeout(300)
    for i in range(3): pg.locator(f'input[name="4-q{i+1}"]').first.check()
    pg.get_by_role('button', name='Submit').click(); pg.wait_for_timeout(300); check('test submit toast', pg.locator('text=Scored 100%').count() > 0)
    # teacher
    pg.get_by_role('tab', name='Teacher').click(); pg.wait_for_timeout(300)
    check('teacher home', '#/teacher' in pg.url and pg.locator('text=Hi Gavin').count() == 1)
    pg.goto(URL + '#/teacher/grade/priya/grade/p-6'); pg.wait_for_timeout(300)
    for btn in pg.get_by_role('button', name='Meets').all(): btn.click()
    pg.get_by_role('button', name='Return').click(); pg.wait_for_timeout(300); check('grade returned', pg.locator('text=Returned to the student').count() > 0)
    pg.goto(URL + '#/teacher/m1/3/lab'); pg.wait_for_timeout(300); check('teacher lesson preview lab', pg.locator('article').count() >= 1)
    b.close()
bad = [n for n, c in ok if not c]
print('PASS' if not bad else 'FAIL', len(ok) - len(bad), '/', len(ok)); print('failed:', bad); print('ERRORS:', errs)
