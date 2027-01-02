#!/usr/bin/env python3
"""Builds shell/app.js from the source files in shell/src (in this order) — the program's code outside the drills.
One bundle on purpose: the parts run back to back exactly as before, with no timers firing in between.
Edit the files in shell/src, then run:  python3 tools/build_shell.py   (and raise VERSION in sw.js)"""
ORDER = ['media', 'sound', 'drill-code', 'drill-polish', 'drill-clear', 'merge', 'core', 'sync-qr', 'tags', 'desk', 'mobile', 'today', 'save', 'keep', 'theme', 'side', 'phone-bar', 'phone-fold', 'display', 'gram', 'sound-button', 'progress', 'find', 'back']
DESC = {'merge': 'combining two copies of a drill’s progress entry by entry (for the sync)', 'sync-qr': 'QR code to connect a second device',
        'media': 'audio and video come from the audio site (zanimavkavka-audio)', 'sound': 'one sound on/off switch for everything (also injected into every drill)',
        'sound-button': 'the speaker button in the bar', 'progress': 'the Progress page', 'find': 'the Find a word page', 'drill-code': 'code and fonts injected into every drill', 'drill-clear': 'inside every drill, before its own code: a mistake got right in the Mistakes log comes off the drill\'s own list', 'drill-polish': 'inside every drill: Enter key label, lock-screen controls for recordings, writing boxes that grow', 'core': 'flags, tab groups, app shortcuts, keyboard mode, sync, language picker, storage, offline',
        'tags': 'tags on every drill (skill, topic, session) for the filter chips',
        'desk': 'computer: Ctrl+K palette, keys, text size', 'mobile': 'phone: bars', 'today': 'navigation bar, Today, sessions, mistakes, pins, Listen library',
        'save': '"Save this recording" buttons',
        'keep': 'protects what is saved on the device; says so when the browser has deleted it',
        'theme': 'themes (from theme-engine.js), focus mode, look switch', 'side': 'side menu (computer) and drill list (phone)', 'phone-bar': 'phone: main button, menu tab, gestures',
        'phone-fold': 'phone: bottom bar folds while you work', 'display': 'Settings → Display', 'gram': '💡 quick explanations for 中文, Deutsch, Русский (lamp button, Alt+G)',
        'back': 'Back (Android, browser): one step per screen'}
import json
ENGINE = open('shell/src/theme-engine.js', encoding='utf-8').read().strip()
# the list of files on the second media site lives in sw.js; copy it into media.js
import re
_sw = open('sw.js', encoding='utf-8').read()
MEDIA2 = json.dumps({'base': re.search(r"const MEDIA2_BASE='([^']+)'", _sw).group(1),
                     'files': json.loads(re.search(r'const MEDIA2_FILES=(\[.*?\]);', _sw, re.S).group(1))}, ensure_ascii=False)
MEDIA2_PH = "/*@@MEDIA2@@*/{base:'',files:[]}"
MEDIA = open('shell/src/media.js', encoding='utf-8').read().strip().replace(MEDIA2_PH, MEDIA2)
# every drill gets the media routing and the sound switch first
MEDIA_IN_DRILLS = MEDIA + '\n;\n' + open('shell/src/sound.js', encoding='utf-8').read().strip()
out = ['/* Language Drills — shell code. Built by tools/build_shell.py from shell/src/*.js; do not edit by hand. */']
for n in ORDER:
    src = open(f'shell/src/{n}.js', encoding='utf-8').read().strip()
    # the theme engine is one source, used by the shell and (as a string) by every drill
    src = src.replace('/*@@THEME_ENGINE@@*/', ENGINE).replace('/*@@THEME_ENGINE_STRING@@*/""', json.dumps(ENGINE)).replace('/*@@MEDIA_STRING@@*/""', json.dumps(MEDIA_IN_DRILLS)).replace(MEDIA2_PH, MEDIA2)
    out.append(f'\n/* ======================= {n}.js — {DESC[n]} ======================= */\n{src}\n;')
open('shell/app.js', 'w', encoding='utf-8').write('\n'.join(out) + '\n')
print('shell/app.js', sum(len(x) for x in out), 'chars')
