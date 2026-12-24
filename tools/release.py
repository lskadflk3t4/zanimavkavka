#!/usr/bin/env python3
"""The last step before you commit or upload:  python3 tools/release.py
Builds shell/app.js, raises VERSION in sw.js by one and writes core-hash.json, the fingerprints that let installed copies
download only the files that changed. Run it after every other change; a file edited afterwards would not reach installed copies.
  --keep    keep the present VERSION (for a second run before anything was published)
  --check   change nothing, only say whether sw.js and core-hash.json fit the files"""
import hashlib, json, os, re, subprocess, sys

os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SW = open('sw.js', encoding='utf-8').read()
ver = int(re.search(r"const VERSION='v(\d+)'", SW).group(1))
files = json.loads(re.search(r'const CORE_FILES=(\[.*?\]);', SW, re.S).group(1))
missing = [f for f in files if not os.path.exists(f)]
if missing:
    sys.exit('In CORE_FILES but not there: ' + ', '.join(missing))


def prints():
    return {f: hashlib.sha256(open(f, 'rb').read()).hexdigest()[:24] for f in files}


if '--check' in sys.argv:
    h = json.load(open('core-hash.json', encoding='utf-8'))
    bad = [f for f, x in prints().items() if h['f'].get(f) != x]
    ok = h['v'] == 'v%d' % ver and not bad
    print('OK, v%d' % ver if ok else 'Run python3 tools/release.py first. Version %s / v%d, changed: %s' % (h['v'], ver, ', '.join(bad) or 'nothing'))
    sys.exit(0 if ok else 1)

subprocess.run([sys.executable, 'tools/build_shell.py'], check=True)
if '--keep' not in sys.argv:
    ver += 1
    open('sw.js', 'w', encoding='utf-8').write(SW.replace(re.search(r"const VERSION='v\d+'", SW).group(0), "const VERSION='v%d'" % ver, 1))
with open('core-hash.json', 'w', encoding='utf-8') as fh:
    json.dump({'v': 'v%d' % ver, 'f': prints()}, fh, ensure_ascii=False, separators=(',', ':'))
print('Ready: v%d, %d files' % (ver, len(files)))
