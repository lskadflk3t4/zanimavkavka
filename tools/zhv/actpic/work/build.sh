#!/bin/bash
# the whole build, in the right order (after a change in phone.css or phone.js: run tools/zhv/phone.py BEFORE this, never after)
cd "$(dirname "$0")/../../../.." || exit 1
for f in freeze/freeze fix/fix photo/photo actpic/actpic func/func; do python3 tools/zhv/$f.py || exit 1; done
python3 tools/debild/build.py && python3 tools/rubild/build.py
