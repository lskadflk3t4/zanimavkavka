"""Shared by pick.py and check.py: open a drill in headless Chromium with the checks (audit.js) inside it."""
import os, tempfile
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(HERE)))
ANCHOR = "upd();go(S.tab&&S.tab!=='scenes'?S.tab:'scenes');"
HOOK = ("window.FZT={SCENES:SCENES,SP:SP,S:S,gen:generate,ren:renderScene,audit:fzAudit,see:fzSee,"
        "fp:typeof fzFP!=='undefined'?fzFP:null,raw:function(on){if(typeof FZON!=='undefined')FZON=!on},"
        "make:typeof fzMake!=='undefined'?fzMake:null,list:typeof FZ!=='undefined'?FZ:null,vis:typeof fzVis!=='undefined'?function(i){fzVis(i);fzUniq(i);return i}:function(i){return i}};")
def page(pw, app='zhv', width=1200):
    s = open(os.path.join(ROOT, 'apps', app + '.html'), encoding='utf-8').read()
    assert s.count(ANCHOR) == 1
    au = open(os.path.join(HERE, 'audit.js'), encoding='utf-8').read()
    if 'function fzFP' not in s:  # no frozen block yet: the fingerprint is needed anyway
        au += open(os.path.join(HERE, 'frozen.js'), encoding='utf-8').read().split('var generateFz=generate;')[0].replace('/*@@FZ@@*/{}', '{}')
    s = s.replace(ANCHOR, au + '\n' + HOOK + ANCHOR)
    f = os.path.join(tempfile.gettempdir(), 'fz_' + app + '.html')
    open(f, 'w', encoding='utf-8').write(s)
    b = pw.chromium.launch()
    pg = b.new_page(viewport={'width': width, 'height': 800})
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto('file://' + f)
    pg.wait_for_timeout(800)
    return b, pg, errs
