#!/usr/bin/env python3
"""Richer pictures for 看图: puts tools/zhv/world/*.js into apps/zhv.html.
  w0…w8 (card things as sprites, people, moods, rooms, look-inside pictures) go between /*<zhv-world>*/ markers just before the
  app indexes the words of every picture; w9 (questions, level switch) between /*<zhv-world2>*/ markers before the phone layout.
world.boxes.json holds the outline of every card drawing; rebuild it with world_boxes.py (needs playwright) when cards change.
Run after apply.py, skills.py, game.py and before phone.py (order only matters the first time). Then raise VERSION in sw.js."""
import glob, json, os
HERE = os.path.dirname(os.path.abspath(__file__))
APP = os.path.join(os.path.dirname(os.path.dirname(HERE)), 'apps', 'zhv.html')
A1 = 'var SCENEWORDS={},PICT={};'
A2 = "upd();go(S.tab&&S.tab!=='scenes'?S.tab:'scenes');"
PATCHES = [
 ("    if(t==='coll'){take(t,objs,function(e){return COLL[e.word]&&!SP[e.key].zone});continue}",
  "    if(t==='coll'){take(t,objs,function(e){return COLL[e.word]&&!SP[e.key].zone});continue}\n    if(t==='mood'){take(t,inst.els.filter(function(e){return e.t==='person'&&e.uniq&&e.mood&&WORDS[e.role]}),function(e){return A(e.mood)});continue}"),
 ("'find','build','listen','where','doing','tf'", "'find','build','listen','where','doing','mood','tf'"),
 ("    if(t==='coll'){var cl=COLL[e.word]",
  "    if(t==='mood')return wMoodQ(item,{head:head,opts:opts,bindOpts:bindOpts,rec:rec,fb:fb,pic:pic,panel:panel,hz:hz});\n    if(t==='coll'){var cl=COLL[e.word]"),
]
def block(s, start, end, body, anchor, before=None):
    b = start + '\n' + body.strip() + '\n' + end + '\n'
    if start in s:
        return s[:s.index(start)] + b + s[s.index(end) + len(end) + 1:]
    if before and before in s:
        return s.replace(before, b + before)
    assert s.count(anchor) == 1, anchor
    return s.replace(anchor, b + anchor)
def main(boxes=True):
    s = open(APP, encoding='utf-8').read()
    for old, new in PATCHES:
        if new in s: continue
        assert s.count(old) == 1, 'patch: ' + old[:50]
        s = s.replace(old, new)
    files = sorted(glob.glob(os.path.join(HERE, 'world', 'w*.js')))
    part = lambda fs: '\n'.join(open(f, encoding='utf-8').read().strip() for f in fs)
    bx = open(os.path.join(HERE, 'world.boxes.json'), encoding='utf-8').read().strip() if boxes and os.path.exists(os.path.join(HERE, 'world.boxes.json')) else '{}'
    one = part([f for f in files if not os.path.basename(f).startswith('w9')])
    assert one.count('/*@@BOXES@@*/{}') == 1
    s = block(s, '/*<zhv-world>*/', '/*</zhv-world>*/', one.replace('/*@@BOXES@@*/{}', bx), A1)
    s = block(s, '/*<zhv-world2>*/', '/*</zhv-world2>*/', part([f for f in files if os.path.basename(f).startswith('w9')]), A2, before='/*<zhv-phone>*/')
    open(APP, 'w', encoding='utf-8').write(s)
    print('apps/zhv.html:', len(s) // 1024, 'KB')
if __name__ == '__main__':
    main()
