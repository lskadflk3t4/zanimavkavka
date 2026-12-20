#!/usr/bin/env python3
"""Measure every card drawing without its background (tools/zhv/world.boxes.json). Needs: pip install playwright.
Run: python3 tools/zhv/world_boxes.py && python3 tools/zhv/world.py"""
import json, os, sys
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import world
open(os.path.join(HERE, 'world.boxes.json'), 'w').write('{}')
world.main()
APP = os.path.join(os.path.dirname(os.path.dirname(HERE)), 'apps', 'zhv.html')
A = world.A2
tmp = os.path.join(HERE, '_boxes.html')
open(tmp, 'w', encoding='utf-8').write(open(APP, encoding='utf-8').read().replace(A, 'window.__SP=SP;' + A))
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(); pg.goto('file://' + tmp)
    r = pg.evaluate("""()=>{const o={},NS='http://www.w3.org/2000/svg',svg=document.createElementNS(NS,'svg');document.body.appendChild(svg);
      Object.keys(__SP).forEach(k=>{const s=__SP[k];if(!s.card||s.vg||k.indexOf('v_')!==0)return;const g=document.createElementNS(NS,'g');g.innerHTML=__zhvStrip(k);svg.appendChild(g);const b=g.getBBox();
        if(b.width>4&&b.height>4)o[k]=[Math.round(b.x),Math.round(b.y),Math.round(b.width),Math.round(b.height)].concat(g.innerHTML.indexOf('stroke-width="17.6"')>=0?[1]:[]);g.remove()});return o}""")
    b.close()
os.remove(tmp)
open(os.path.join(HERE, 'world.boxes.json'), 'w', encoding='utf-8').write(json.dumps(r, separators=(',', ':')))
print(len(r), 'cards measured')
