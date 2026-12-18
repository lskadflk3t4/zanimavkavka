#!/usr/bin/env python3
"""Writes media-size.json: {"audio-de/01.webm": bytes, …} for every recording on the two media sites.
The "Save this recording" buttons use it for the size shown and to know which recordings have a video.
Run it after adding recordings:  python3 tools/media_sizes.py <clone of zanimavkavka-audio> <clone of zanimavkavka-audio2>"""
import json, re, subprocess, sys
out = {}
for repo in sys.argv[1:]:
    for line in subprocess.check_output(['git', '-c', 'core.quotepath=off', '-C', repo, 'ls-tree', '-r', '-l', 'HEAD'], text=True).splitlines():
        meta, path = line.split('\t', 1)
        size = meta.split()[3]
        if re.match(r'(audio|video)-[a-z0-9]+/[^/]+\.(webm|mp3|mp4|m4a|ogg|opus)$', path, re.I) and size.isdigit():
            out[path] = int(size)
json.dump(dict(sorted(out.items())), open('media-size.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('media-size.json', len(out), 'files', round(sum(out.values()) / 1e6), 'MB')
