#!/bin/bash
# after every change of rows.txt: start from the committed table, add the rows, build. Call from the work folder.
H="$(cd "$(dirname "$0")" && pwd)"; git -C "$H" checkout -q -- "$H/../cards.tsv" "$H/../../../rubild/sentences.txt"
python3 "$H/3_rows.py" && bash "$H/build.sh"
