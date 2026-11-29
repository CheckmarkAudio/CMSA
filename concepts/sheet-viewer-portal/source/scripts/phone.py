from playwright.sync_api import sync_playwright
import sys
URL = 'file:///workspace/cmsa-sheet-viewer-portal/prototype-site/index.html'
if len(sys.argv) > 1: URL = sys.argv[1]
OUT = sys.argv[2] if len(sys.argv) > 2 else '/workspace/cmsa-sheet-viewer-portal/screenshots'
res = []; errs = []
def check(n, c): res.append((n, bool(c)))
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
    pg = ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
    cdp = ctx.new_cdp_session(pg)
    def shot(n, w=600): pg.wait_for_timeout(w); pg.screenshot(path=f'{OUT}/{n}.png')
    def pane(): return pg.evaluate("""() => { const s = document.querySelector('.viewer-shell'); let best='', d=1e9; s.querySelectorAll('[data-pane]').forEach(n=>{const x=Math.abs(n.offsetLeft-s.scrollLeft); if(x<d){d=x;best=n.dataset.pane}}); return best }""")
    def swipe(dx, y=400, steps=12):  # finger drag; negative = left
        x0 = 340 if dx < 0 else 50; x1 = x0 + dx
        cdp.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'x': x0, 'y': y}]})
        for i in range(1, steps + 1):
            cdp.send('Input.dispatchTouchEvent', {'type': 'touchMove', 'touchPoints': [{'x': x0 + dx * i / steps, 'y': y}]}); pg.wait_for_timeout(16)
        cdp.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []}); pg.wait_for_timeout(900)
    pg.goto(URL); pg.evaluate('localStorage.clear()'); pg.goto(URL + '#/learn/all'); pg.reload(); pg.wait_for_selector('h1'); pg.wait_for_timeout(600)
    check('starts on library pane', pane() == 'library')
    sw = pg.evaluate("document.querySelector('.viewer-shell').scrollWidth > document.querySelector('.viewer-shell').clientWidth + 100")
    check('panes overflow horizontally', sw)
    peek = pg.evaluate("(() => { const r = document.querySelector('[data-pane=reader]').getBoundingClientRect(); return r.left < innerWidth - 20 && r.left > innerWidth - 80 })()")
    check('reader peeks from right', peek)
    shot('p1-phone-library-peek')
    # real touch swipe left -> reader
    swipe(-260); check('swipe left reaches reader', pane() == 'reader'); shot('p2-phone-swiped-to-reader')
    swipe(260); check('swipe right back to library', pane() == 'library')
    swipe(260); check('swipe right reaches sidebar', pane() == 'sidebar'); shot('p3-phone-sidebar-pane-library-peek')
    # mid-swipe capture
    pg.evaluate("(() => { const s = document.querySelector('.viewer-shell'); s.style.scrollSnapType='none'; const l = document.querySelector('[data-pane=library]'); s.scrollLeft = l.offsetLeft - 140 })()"); shot('p4-phone-mid-swipe', 300)
    pg.evaluate("document.querySelector('.viewer-shell').style.scrollSnapType=''"); pg.wait_for_timeout(500)
    # tab bar
    pg.locator('nav.tabbar').get_by_role('button', name='Library').click(); pg.wait_for_timeout(700); check('Library tab -> library', pane() == 'library')
    pg.locator('.viewer-library a[href*="/4/cover"]').first.click(); pg.wait_for_timeout(900)
    check('tap lesson -> reader pane', pane() == 'reader' and '/learn/all/4/cover' in pg.url); shot('p5-phone-lesson-reader')
    pg.locator('nav.tabbar').get_by_role('button', name='Saved').click(); pg.wait_for_timeout(900); check('Saved tab -> saved list', pane() == 'library' and '/learn/saved' in pg.url); shot('p6-phone-saved')
    pg.locator('nav.tabbar').get_by_role('button', name='Patch Lab').click(); pg.wait_for_timeout(3500); check('Patch Lab tab -> reader embed', pane() == 'reader' and pg.locator('iframe[title="Patch Lab"]').count() == 1); shot('p7-phone-patch-lab', 800)
    pg.locator('nav.tabbar').get_by_role('button', name='More').click(); pg.wait_for_timeout(800); check('More tab -> sidebar', pane() == 'sidebar'); shot('p8-phone-more-sidebar')
    # go to a page
    pg.get_by_role('textbox', name='Go to a page').fill('programming'); pg.wait_for_timeout(300); shot('p9-phone-go-to-page', 300)
    pg.keyboard.press('Enter'); pg.wait_for_timeout(900); check('go-to opens lesson', '/learn/all/4/cover' in pg.url and pane() == 'reader')
    pg.get_by_role('button', name='Theme and colors').click(); pg.wait_for_timeout(300); check('palette opens settings', pg.get_by_role('radio', name='Night gold').count() == 1); shot('p10-phone-palette', 300); pg.keyboard.press('Escape')
    # tab bar visible, not clipped
    tb = pg.evaluate("(() => { const r = document.querySelector('.tabbar').getBoundingClientRect(); return [r.bottom <= innerHeight + 1, r.height] })()"); check('tabbar in viewport', tb[0])
    # teacher
    pg.goto(URL + '#/teacher/attention'); pg.wait_for_timeout(900); check('teacher tabs', pg.locator('nav.tabbar').get_by_role('button', name='Attention').count() == 1); shot('p11-phone-teacher')
    b.close()
bad = [n for n, c in res if not c]
print('PASS' if not bad else 'FAIL', len(res) - len(bad), '/', len(res)); print('failed:', bad); print('ERRORS:', errs)
