from playwright.sync_api import sync_playwright
URL = 'file:///workspace/cmsa-sheet-viewer-portal/prototype-site/index.html'
import sys
if len(sys.argv) > 1: URL = sys.argv[1]
OUT = '/workspace/cmsa-sheet-viewer-portal/screenshots'
errs = []
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    pg = b.new_page(viewport={'width': 1440, 'height': 900})
    pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
    pg.on('pageerror', lambda e: errs.append(str(e)))
    def shot(name, wait=450):
        pg.wait_for_timeout(wait); pg.screenshot(path=f'{OUT}/{name}.png')
    def go(h): pg.goto(URL + '#' + h); pg.wait_for_timeout(450)
    pg.goto(URL); pg.evaluate("localStorage.clear()"); go('/learn'); pg.reload(); pg.wait_for_selector('h1')
    shot('01-student-home')
    go('/learn/all')
    pg.get_by_role('button', name='Status').click(); pg.wait_for_timeout(200)
    pg.get_by_label('Done', exact=False).first.check() if pg.get_by_label('Done', exact=False).count() else None
    shot('02-library-filters')
    pg.keyboard.press('Escape'); pg.mouse.click(700, 60)
    go('/learn/all/4/cover')
    pg.locator('article button', has_text='Lab').first.hover(); pg.wait_for_timeout(900); shot('03-lesson-cover-hover-reveal')
    go('/learn/all/4/read?hl=s5'); shot('04-read-highlight', 1200)
    go('/learn/saved/4/cover'); shot('05-saved-bookmarks')
    go('/learn/col-c-sample1/4/read?hl=s5'); shot('06-collection', 1000)
    go('/learn/all/4/lab'); shot('07-lab-patch-lab')
    go('/learn/tools/patch-lab'); shot('08-patch-lab-embedded', 3500)
    go('/learn/all/4/watch?t=163'); shot('09-watch-saved-moment')
    # zoom + view menu
    go('/learn/all/4/read'); pg.get_by_role('button', name='Zoom in').first.click(); pg.get_by_role('button', name='Zoom in').first.click()
    pg.get_by_role('button', name='View', exact=True).click(); shot('10-zoom-view-menu')
    pg.keyboard.press('Escape'); pg.keyboard.press('0')
    # theme switcher + presets
    go('/learn/all/4/cover'); pg.get_by_role('button', name='Settings').click(); shot('11-preset-switcher')
    for tid, nm in [('sage', 'Soft sage'), ('paper', 'Warm paper'), ('night', 'Night gold')]:
        pg.get_by_role('radio', name=nm).click(); pg.wait_for_timeout(200); shot(f'12-theme-{tid}')
        if tid == 'night':
            pg.keyboard.press('Escape'); shot('13-night-lesson')
    pg.get_by_role('button', name='Settings').click(); pg.get_by_role('radio', name='Workbook').click(); pg.keyboard.press('Escape')
    go('/teacher'); shot('20-teacher-home')
    go('/teacher/attention/maya/overview'); shot('21-teacher-student')
    go('/teacher/grade/priya/grade/p-6'); shot('22-teacher-grade')
    pg.set_viewport_size({'width': 390, 'height': 844})
    go('/learn/all'); shot('30-phone-library')
    go('/learn/all/4/cover'); shot('31-phone-cover')
    go('/learn/all/4/lab'); shot('32-phone-lab')
    go('/learn/all'); pg.get_by_role('button', name='Open navigation').first.click(); shot('33-phone-nav')
    pg.set_viewport_size({'width': 1024, 'height': 768})
    go('/learn/all/4/cover'); shot('40-tablet-cover')
    # art
    pg.set_viewport_size({'width': 1440, 'height': 900})
    go('/learn'); shot('50-art-home')
    go('/learn/m2'); shot('51-art-module-cover')
    go('/learn/all/6/cover'); shot('52-art-lesson-cover')
    pg.evaluate("localStorage.setItem('cmsa.saved.v1', JSON.stringify({v:1,bookmarks:[],collections:[],filters:[],recent:{},prefs:{}}))"); pg.reload(); go('/learn/saved'); pg.reload(); shot('53-art-empty-saved')
    go('/learn/all'); pg.get_by_placeholder('Search').first.fill('zzzz'); shot('54-art-no-match')
    pg.get_by_placeholder('Search').first.fill('')
    pg.set_viewport_size({'width': 390, 'height': 844})
    go('/learn/m3'); shot('55-phone-art-module')
    pg.set_viewport_size({'width': 1440, 'height': 900})
    go('/learn/all/4/cover'); pg.get_by_role('button', name='Settings').click(); pg.get_by_role('radio', name='Warm paper').click(); pg.keyboard.press('Escape'); shot('56-art-paper-lesson')
    pg.get_by_role('button', name='Settings').click(); pg.get_by_role('radio', name='Soft sage').click(); pg.keyboard.press('Escape'); go('/learn/m2'); shot('57-art-sage-module')
    pg.get_by_role('button', name='Settings').click(); pg.get_by_role('radio', name='Night gold').click(); pg.keyboard.press('Escape'); go('/learn/all/4/cover'); shot('58-art-night-lesson')
    b.close()
print('ERRORS:', errs)
