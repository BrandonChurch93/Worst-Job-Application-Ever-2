#!/usr/bin/env python3
# seam.py P55.mp4 OUT1.png OUT2.png RUNS(json list of [first,last] played) : the seam sheets, from the two VIDEOS (coded, with the words), Preview 54 = Thursday's, Preview 55 = the redraw.
import sys, json, subprocess, numpy as np
from PIL import Image, ImageDraw, ImageFont
P55, O1, O2 = sys.argv[1:4]; RUNS = json.loads(sys.argv[4]); P54 = '/dev/shm/thu4/thursday4-silent-words-crf28.mp4'; W, H = 960, 540
f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 14); fb = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 15)
def grab(v, frames):
    idx = sorted(set(x // 2 for x in frames)); sel = '+'.join(f'eq(n,{i})' for i in idx)
    r = subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-i', v, '-vf', f"select='{sel}'", '-vsync', '0', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True); assert r.returncode == 0 and len(r.stdout) == len(idx) * W * H * 3
    a = np.frombuffer(r.stdout, np.uint8).reshape(len(idx), H, W, 3); return {2 * i: Image.fromarray(a[k]) for k, i in enumerate(idx)}
WH = (255, 255, 255)
# SHEET 1: the three named ends, top band at real size, Thursday's above the redraw
G = [([2356, 2358, 2360], 480, 'the row leaves at the top right'), ([13562, 13564, 13566], 0, 'the row and heading leave at the top left'), ([13670, 13672, 13674], 0, 'the row and heading come in at the top left')]
fr = [x for g in G for x in g[0]]; a, b = grab(P54, fr), grab(P55, fr); BH = 84; CW = 480
S = Image.new('RGB', (3 * CW + 20, 44 + 3 * (22 + 20 + BH + 20 + BH + 8)), (24, 24, 24)); d = ImageDraw.Draw(S)
d.text((8, 4), 'SEAM SHEET 1 of 2. Three stretch ends, from the two videos as coded, with the words laid (the draft setting, 960 by 540). Real size, NOT the whole top band:', font=fb, fill=WH)
d.text((8, 23), 'each crop is 480 px wide and rows 0 to 83 (the side of the frame where the px differ). In each group Thursday\'s video above, the redraw below.', font=fb, fill=WH)
y = 44
for frames, x0, what in G:
    d.text((8, y), f'Played {frames[0]}, {frames[1]}, {frames[2]} (columns {x0} to {x0+CW-1}): {what}. {frames[1]} is redrawn by the lead\'s word; {frames[0]} lies inside the stretch as listed; {frames[2]} is Thursday\'s picture, kept.' if frames[0] != 13670 else f'Played {frames[0]}, {frames[1]}, {frames[2]} (columns {x0} to {x0+CW-1}): {what}. {frames[1]} is redrawn by the lead\'s word; {frames[0]} is Thursday\'s picture; {frames[2]} begins the stretch as listed.', font=f, fill=WH); y += 22
    for lab, src in [("THURSDAY'S VIDEO (Preview 54)", a), ('THE REDRAW (Preview 55)', b)]:
        d.text((8, y), lab + ': ' + '   |   '.join(f'played {x}' for x in frames), font=f, fill=(255, 220, 0)); y += 20
        for k, x in enumerate(frames): S.paste(src[x].crop((x0, 0, x0 + CW, BH)), (8 + k * (CW + 2), y))
        y += BH
    y += 8
S.save(O1); print(O1, S.size, S.size[0] * S.size[1])
# SHEET 2: every stretch end, the redraw's first and last redrawn picture, half size, a band of the frame around the px that differ from Thursday's; and the row at real size
ends = [x for r in RUNS for x in r]; c = grab(P55, ends + [1500]); t = grab(P54, ends + [1500]); n = len(ends); cols = 3; rows = -(-n // cols)
TH = min(135, int((1140000 / (cols * 482 + 16) - 44 - 124) / rows - 20)); FULL = 2 * TH
S = Image.new('RGB', (cols * 482 + 16, 44 + rows * (TH + 20) + 22 + 94 + 8), (24, 24, 24)); d = ImageDraw.Draw(S)
d.text((8, 4), 'SEAM SHEET 2 of 2. Every stretch end of the redraw in Preview 55 (the video as coded, with the words; the draft setting): the first and the last redrawn picture', font=fb, fill=WH)
d.text((8, 23), f'of each stretch, half size, NOT the whole frame: a band of {FULL} rows around the px that differ most from Thursday\'s video. Bottom: the step row at real size.', font=fb, fill=WH)
for k, x in enumerate(ends):
    X = 8 + (k % cols) * 482; Y = 44 + (k // cols) * (TH + 20); r = RUNS[k // 2]
    dd = np.abs(np.asarray(c[x]).astype(np.int16) - np.asarray(t[x]).astype(np.int16)).max(axis=2); ys = np.nonzero(dd >= 48)[0]
    mid = int(np.median(ys)) if len(ys) else FULL // 2; y0 = max(0, min(H - FULL, mid - FULL // 2)); y0 -= y0 % 2
    d.text((X, Y), f'played {x}: {"FIRST" if k % 2 == 0 else "LAST"} redrawn of {r[0]} to {r[1]}; rows {y0} to {y0+FULL-1}', font=f, fill=WH); S.paste(c[x].crop((0, y0, W, y0 + FULL)).resize((480, TH), Image.LANCZOS), (X, Y + 20))
Y = 44 + rows * (TH + 20)
d.text((8, Y), "The step row at real size, played 1500 (columns 503 to 907, rows 4 to 97). Left: Thursday's video (five discs). Right: the redraw (four discs).", font=f, fill=WH)
S.paste(t[1500].crop((503, 4, 908, 98)), (8, Y + 22)); S.paste(c[1500].crop((503, 4, 908, 98)), (8 + 420, Y + 22))
S.save(O2); print(O2, S.size, S.size[0] * S.size[1])
