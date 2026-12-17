#!/usr/bin/env python3
"""Puts the 🎧 tab (lx.js + lx.css) into the drills, between the markers /*<lx>*/ … /*</lx>*/, and writes apps/rusatz.html.
The drills' own code is not changed. The exercises themselves are the files lx-<drill>.json:
  python3 tools/listenx/ru.py && python3 tools/listenx/de.py && python3 tools/listenx/zh.py     after adding recordings
  python3 tools/listenx/build.py && python3 tools/conn_path/build.py                             then raise VERSION in sw.js"""
import json, os, re

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
T = '🎧 Listenings'
PAGES = {
    'ru': dict(lang='ru', tab=T, lede='Cases, endings and verb forms in real sentences from Аудирование, each with its audio.'),
    'rudeprep': dict(lang='ru', tab=T, lede='Russian prepositions in real sentences from Аудирование, each with its audio.'),
    'de': dict(lang='de', tab=T, lede='Articles, endings and verb forms in real sentences from Hören, each with its audio.'),
    'derek': dict(lang='de', tab=T, lede='Prepositions in real sentences from Hören, each with its audio.'),
    'satz': dict(lang='de', tab=T, lede='Build real sentences from Hören. Listen, then put the blocks in order.'),
    'zhpat': dict(lang='zh', tab=T, lede='Grammar in real sentences from your listenings, podcasts and audiobooks, each with its audio.'),
    'zhpart': dict(lang='zh', tab=T, lede='Particles in real sentences from your listenings, podcasts and audiobooks, each with its audio.'),
    'zhprep': dict(lang='zh', tab=T, lede='Prepositions in real sentences from your listenings, podcasts and audiobooks, each with its audio.'),
    'zhsent': dict(lang='zh', tab='🎧 By pattern', lede='Build sentences from your listenings, podcasts and audiobooks, one pattern at a time.'),
    'rusatz': dict(lang='ru', alone=1, lede='Build real sentences from Аудирование: from the translation or by ear.'),
}
RUSATZ = '''<!doctype html>
<html lang="ru"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Русский · Фразы</title>
<style>
:root{--bg:#F2F5F3;--surface:#FFFFFF;--ink:#1B2421;--muted:#5D6B66;--line:#D8E0DC;--jade:#2B7A5E;--jade-soft:#E1EFE9;--seal:#B5442F;--seal-soft:#F7E5E0;--f-read:"Literata",Georgia,serif;--f-ui:"Manrope",system-ui,-apple-system,"Segoe UI",sans-serif}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){--bg:#111715;--surface:#19211F;--ink:#E3EBE7;--muted:#93A39C;--line:#2B3632;--jade:#62C39C;--jade-soft:#1D3229;--seal:#E58169;--seal-soft:#3A221D;color-scheme:dark}}
:root[data-theme="dark"]{--bg:#111715;--surface:#19211F;--ink:#E3EBE7;--muted:#93A39C;--line:#2B3632;--jade:#62C39C;--jade-soft:#1D3229;--seal:#E58169;--seal-soft:#3A221D;color-scheme:dark}
*{box-sizing:border-box}html{-webkit-text-size-adjust:100%}body{margin:0;background:var(--bg);color:var(--ink);font-family:var(--f-ui);font-size:15px;line-height:1.55}
.wrap{max-width:680px;margin:0 auto;padding:0 16px 90px}header.top{padding:22px 0 8px}.eyebrow{font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--muted)}
h1{font-family:var(--f-read);font-weight:600;font-size:clamp(22px,5vw,30px);line-height:1.2;margin:2px 0 4px}body.lx-round header.top{display:none}
</style></head><body><div class="wrap"><header class="top" id="hd"><div class="eyebrow">Русский · из Аудирования</div><h1>Фразы <span style="font-weight:400">· Sentence builder</span></h1></header><main id="app"></main></div>
<script>
</script>
</body></html>
'''


def main():
    js = open(os.path.join(HERE, 'lx.js'), encoding='utf-8').read().strip()
    css = re.sub(r'\n', '', open(os.path.join(HERE, 'lx.css'), encoding='utf-8').read()).replace('\\', '\\\\').replace("'", "\\'")
    js = js.replace('/*@@CSS@@*/', css)
    for fid, c in PAGES.items():
        p = os.path.join(ROOT, 'apps', fid + '.html')
        s = RUSATZ if fid == 'rusatz' else open(p, encoding='utf-8').read()
        assert os.path.exists(os.path.join(ROOT, 'lx-%s.json' % fid)), fid
        block = '/*<lx>*/\nwindow.LXC=' + json.dumps(dict(fid=fid, **c), ensure_ascii=False) + ';\n' + js + '\n/*</lx>*/'
        if '/*<lx>*/' in s:
            s = re.sub(r'/\*<lx>\*/.*?/\*</lx>\*/', lambda m: block, s, flags=re.S)
        else:
            k = s.rfind('</body>')
            assert k > 0, fid
            s = s[:k] + '<script>\n' + block + '\n</script>\n' + s[k:] if fid != 'rusatz' else s.replace('<script>\n</script>', '<script>\n' + block + '\n</script>')
        open(p, 'w', encoding='utf-8').write(s)
    print('🎧 tab in', ', '.join(PAGES))


if __name__ == '__main__':
    main()
