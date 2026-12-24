# New HSK (HSK 3.0) in the 中文 section: plan and where it stands

Source: the official syllabus (file H_DG_1110, published 2025-11, in force 2026-07) and the official sample papers
(levels 1–6, 7–9, speaking 3–6). Target for new content: levels 1–4. Rules for every step: add, never change or delete
what is there; keep Learn · Words · Listen · Write; phone (Samsung S25) and computer, offline, physical keyboard;
看图 stays vocabulary only.

| # | Step | State |
|---|---|---|
| 1 | Official levels as shared data | **done** (24 Dec 2026): `hsk-official.json`, used by 看图, 生词卡, Find a word, the Listening library and 写字 |
| 2 | Character writing drill | **done** (24 Dec 2026): 中文 → Words → 写字 (`apps/zhzi.html`) |
| 3 | Exam-style formats from the bundle's own sentences (question → reply, dialogue pairing, six-word gap fill, short text + ★ question) | open |
| 4 | Picture + given word → write a sentence (Write, with 看图 pictures; level 4 model sentences are in the answer key) | open |
| 5 | Mock exam, levels 2–4, timed, real section order | open: needs the paper PDFs (the picture items) |
| 6 | Grammar coverage line on the Progress page; gaps filled for levels 2–4 | open |

Also done on 24 Dec 2026: the listening tests of the sample papers for levels 1–4 are recordings 078–081 in 播客
(group “HSK 样卷 · Sample papers”), made by `tools/hsk3/listen/build.py`.

Not added, on purpose (levels 1–4 are the target, and there is no separate speaking section): the listening audio of
levels 5, 6 and 7–9, the four speaking recordings (levels 3–6) and the levels 7–9 interpreting recording. To add a
listening paper later: put its machine transcript (`HSK_n_listening.txt`) and a proofread `hskN.txt` into
`tools/hsk3/listen/`, the audio as `audio-6/0NN.webm` into zanimavkavka-audio2, and run the build.

## Files

- `tools/hsk3/src/` the word list (`hsk_vocab.tsv`), the character lists (`hsk_characters.json`) and `EXAM_FORMATS.md`
  (sections, timings and question types of every level, for steps 3 and 5)
- `tools/hsk3/build.py` → `hsk-official.json`
- `tools/hsk3/zhv.py` (看图), `tools/hsk3/zhkarten.py` (生词卡), `tools/hsk3/grade.py` (Listening library)
- `tools/hsk3/listen/` the sample-paper listenings
- `tools/zhzi/` the character writing drill's data

## Notes for the next steps

- The official site lists a newer syllabus file (“1219”) than the one used here (“1110”); they were not compared.
- The grammar, task and topic outlines of the syllabus and the full text of the papers are in the handoff pack
  (`syllabus_text/`, `sample_papers_text/`), not in this repo.
- The listening transcripts were checked against the printed papers and answer keys by reading, not by ear.
