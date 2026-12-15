"""Adds a 🖼 看图 button to the word popup of the Chinese listening drills.
It opens 看图 · Picture words at a picture that shows the word (window.__dpJump('w:<word>') in apps/zhv.html).
Idempotent: skips files that already have the button."""
import os
APPS = ['zhl', 'zhl2', 'zhmy', 'zhpod', 'zhfog', 'zhalien']
BTN_OLD = "my words'}</button></div>`;"
BTN_NEW = "my words'}</button><button class=\"zw-btn\" type=\"button\" data-zw=\"pic\" title=\"Bild in 看图 · Picture words\">🖼 看图</button></div>`;"
H_OLD = "else if(a==='star'){toggle(rec,d);openSheet(rec)}};"
H_NEW = "else if(a==='star'){toggle(rec,d);openSheet(rec)}else if(a==='pic'){try{var sw=window.top||window.parent;if(sw.__dpOpenSec){closeSheet();sw.__dpOpenSec('zhv','w:'+rec.w)}}catch(z){}}};"
def apply(root):
    n = 0
    for a in APPS:
        p = os.path.join(root, 'apps', a + '.html')
        s = open(p, encoding='utf-8').read()
        if 'data-zw="pic"' in s: continue
        assert s.count(BTN_OLD) == 1 and s.count(H_OLD) == 1, p
        s = s.replace(BTN_OLD, BTN_NEW).replace(H_OLD, H_NEW)
        open(p, 'w', encoding='utf-8').write(s); n += 1
    return n
