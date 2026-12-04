#!/usr/bin/env python3
# words.py: the narrator's words as a panel at the foot of the picture, from cut/CUTLIST.json.
#   python3 words.py CUTLIST.json out.ass [--first F] [--last L]
# Reads only: fps, lines[].text, lines[].startSeconds, lines[].endSeconds, lines[].id.
# A line's text is cut at " / " into phrases; phrases are gathered into rows of at most 44 letters;
# each row is shown for a share of the line's time in proportion to its letters (an ESTIMATE of when the
# words are said, not read from the take). --first/--last (frames at the cut's fps): the film starts at
# frame F, so times are moved back by F/fps and rows outside are left out.
# Then:  ffmpeg -i silent.mp4 [-i sound] -vf "ass=out.ass" -c:v libx264 -crf 16 -preset medium -pix_fmt yuv420p [-c:a aac -b:a 192k -shortest] out.mp4
import json, sys
a = sys.argv[1:]
src, out = a[0], a[1]
first = int(a[a.index('--first') + 1]) if '--first' in a else 0
last = int(a[a.index('--last') + 1]) if '--last' in a else None
cut = json.load(open(src))
fps = cut['fps']
t0 = first / fps
t1 = (last + 1) / fps if last is not None else cut['frameCount'] / fps
ROW = 44
def rows(text):
    got, row = [], ''
    for p in [p.strip() for p in text.split(' / ') if p.strip()]:
        if row and len(row) + 1 + len(p) > ROW: got.append(row); row = p
        else: row = (row + ' ' + p).strip()
    if row: got.append(row)
    return got
def stamp(s):
    s = max(0, s); h = int(s // 3600); m = int(s % 3600 // 60); return f'{h}:{m:02d}:{s % 60:05.2f}'
head = '''[Script Info]
ScriptType: v4.00+
PlayResX: 960
PlayResY: 540
WrapStyle: 2
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Words,DejaVu Sans,24,&H00FFFFFF,&H00FFFFFF,&H40101010,&H40101010,0,0,0,0,100,100,0,0,3,7,0,2,40,40,22,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
'''
ev = []
for n, line in enumerate(cut['lines']):
    rs = rows(line['text'])
    total = sum(len(r) for r in rs) or 1
    t = line['startSeconds']; span = line['endSeconds'] - line['startSeconds']
    for r in rs:
        d = span * len(r) / total
        s, e = t - t0, t + d - t0
        t += d
        if e <= 0 or s >= t1 - t0: continue
        ev.append(f"Dialogue: {n},{stamp(s)},{stamp(min(e, t1 - t0))},Words,{line['id']},0,0,0,,{r}")
open(out, 'w').write(head + '\n'.join(ev) + '\n')
print(f'{len(ev)} rows from {len(cut["lines"])} lines, fps {fps}, from {t0:.3f} s to {t1:.3f} s -> {out}')
