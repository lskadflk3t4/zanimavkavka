#!/usr/bin/env python3
"""Builds listen-index.json: every listening recording in the bundle, for the Listen library.
Run from the repo root after adding recordings:  python3 tools/listen_index.py"""
import json, re

def dur_blocks(p):
    e = 0.0
    for b in p.get('blocks', []):
        for l in b.get('lines', []):
            try: e = max(e, float(l[1]))
            except Exception: pass
    return round(e)

def zh_source(fid, path, group_fn, level_fn):
    d = json.load(open(path))
    out = []
    for pid, p in d['p'].items():
        out.append({'f': fid, 'p': pid, 't': p.get('zh') or '', 'e': p.get('title') or '',
                    'g': group_fn(pid, p), 'lv': level_fn(pid, p), 'd': dur_blocks(p)})
    return out

ZHL = [(1,12),(13,23),(24,35),(36,45),(46,53),(54,63),(64,71),(72,82),(83,91),(92,101),(102,109),(110,119),(120,128),(129,136)]
ZHL2 = [(1,'家庭 Family'),(18,'住房 Housing'),(34,'教育 Education'),(51,'消费 Spending'),(68,'健康 Health'),(85,'聊天 Chatting'),
        (93,'南北差异 North and south'),(110,'送礼 Giving gifts'),(125,'中国与世界 China and the world'),(140,'城市化 Urbanisation'),
        (155,'生活中的科技 Technology'),(170,'求职 Job hunting')]
def zhl_g(pid, p):
    n = int(pid)
    for i, (a, b) in enumerate(ZHL):
        if a <= n <= b: return 'Lesson %d' % (i + 1)
    return ''
def zhl2_g(pid, p):
    n = int(pid); lab = ''
    for i, (a, t) in enumerate(ZHL2):
        if n >= a: lab = 'Lesson %d · %s' % (i + 1, t)
    return lab

pod_html = open('apps/zhpod.html', encoding='utf-8').read()
LEVELS = json.loads(re.search(r'const LEVELS=(\[.*?\]\]\]);', pod_html).group(1))
POD = {}
for name, _note, ids in LEVELS:
    for i in ids: POD[i] = name.replace('Native podcasts · ', 'Native · ')

items = []
items += zh_source('zhl', 'listening-data.json', zhl_g, lambda i, p: '听力 1')
items += zh_source('zhl2', 'listening2-data.json', zhl2_g, lambda i, p: '听力 2')
items += zh_source('zhmy', 'story-data.json', lambda i, p: '神秘的电话', lambda i, p: 'Audiobook')
items += zh_source('zhalien', 'alien-data.json', lambda i, p: '外星人在上海', lambda i, p: 'Audiobook')
items += zh_source('zhfog', 'fog-data.json', lambda i, p: '雾中的第十三封信', lambda i, p: 'HSK 3–4')
items += zh_source('zhpod', 'podcast-data.json', lambda i, p: POD.get(i, ''), lambda i, p: POD.get(i, ''))

dh = json.load(open('dehoer-data.json'))
for x in dh['parts']:
    items.append({'f': 'dehoer', 'p': x['id'], 't': x.get('title', ''), 'e': x.get('sub', ''), 'g': x.get('group', ''),
                  'lv': x.get('ex', ''), 'd': round(x.get('dur') or 0)})

rul = open('apps/rul.html', encoding='utf-8').read()
L = json.loads(re.search(r'<script id="lessonsData"[^>]*>(.*?)</script>', rul, re.S).group(1))
for x in L:
    items.append({'f': 'rul', 'p': x['id'], 't': x.get('title', ''), 'e': x.get('titleFr', ''),
                  'g': 'Video' if x.get('video') else 'Audio', 'lv': '', 'd': round(x.get('dur') or 0)})

json.dump({'v': 1, 'items': items}, open('listen-index.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print(len(items), 'recordings,', round(sum(i['d'] for i in items) / 3600, 1), 'hours')
# official HSK levels: the share of each Chinese recording's words within level 1 … 6 (see tools/hsk3/grade.py)
import os, subprocess, sys
if os.path.exists('hsk-official.json'): subprocess.run([sys.executable, 'tools/hsk3/grade.py'], check=False)
