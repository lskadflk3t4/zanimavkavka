#!/usr/bin/env python3
"""生词卡: one more automatic category, "HSK level (official)", read from hsk-official.json.
Group by it, filter by it (Only these / ▶ Learn) and export it like the other categories. Nothing else in the tags changes;
Deutsch → Karten is not touched. Safe to run again (it does nothing the second time)."""
import os
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
path = os.path.join(ROOT, 'apps', 'zhkarten.html'); s = open(path, encoding='utf-8').read()
if '/*hsk3*/' in s:
    print('apps/zhkarten.html: already has the official level'); raise SystemExit
def rep(old, new):
    global s
    assert s.count(old) == 1, (s.count(old), old[:70])
    s = s.replace(old, new)
rep("const CAT_IDS=['lesson','scene','fn','fam','topic','prob','stage','conf','own'];",
    "const CAT_IDS=['lesson','scene','fn','fam','topic','prob','stage','conf','own'].concat(ZH?['hsk']:[]);/*hsk3*/\n"
    "/* official HSK level of a word (hsk-official.json, loaded once; 7 = levels 7–9, 0 = not in the list) */\n"
    "let HSKLV=null;if(ZH){const gj=u=>fetch(u).then(r=>{if(!r.ok)throw 0;return r.json()});gj('hsk-official.json').catch(()=>gj('../hsk-official.json')).then(d=>{const m={};"
    "Object.keys(d.w).forEach(l=>d.w[l].split('\\n').forEach(r=>{const w=r.split('|')[0];if(!m[w]||+l<m[w])m[w]=+l}));HSKLV=m;try{if(typeof window.__wkRedraw==='function')window.__wkRedraw()}catch(e){}}).catch(()=>{})}\n"
    "const hskOf=k=>{if(!HSKLV)return '…';const w=W[k]||{},l=HSKLV[w.tgt||k]||HSKLV[k];return l?String(l):'0'};")
rep("const TAGSLUG=ZH?{lesson:'lesson',", "const TAGSLUG=ZH?{hsk:'hsk',lesson:'lesson',")
rep("cats:{lesson:'Lesson / unit',scene:'Recording',fn:'Word type',fam:'Character family',",
    "cats:{hsk:'HSK level (official)',lesson:'Lesson / unit',scene:'Recording',fn:'Word type',fam:'Character family',")
rep("    case 'own':return t.o?String(t.o).split(',').map(x=>x.trim()).filter(Boolean):[]}",
    "    case 'hsk':return [hskOf(k)];\n    case 'own':return t.o?String(t.o).split(',').map(x=>x.trim()).filter(Boolean):[]}")
rep("function lab(cat,v){if(v==null||v==='')return L.none;",
    "function lab(cat,v){if(v==null||v==='')return L.none;\n  if(cat==='hsk')return v==='0'?'Not in the official list':v==='7'?'HSK 7–9':v==='…'?'…':'HSK '+v;")
rep("  const O={fn:Object.keys(L.fn),", "  if(cat==='hsk')return v==='0'?9:+v||10;\n  const O={fn:Object.keys(L.fn),")
open(path, 'w', encoding='utf-8').write(s)
print('apps/zhkarten.html: category "HSK level (official)" added')
