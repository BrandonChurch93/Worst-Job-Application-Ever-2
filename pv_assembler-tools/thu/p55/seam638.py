#!/usr/bin/env python3
# seam638.py P55.mp4 OUT.png : ORDER 638's sheet. The three named ends, Thursday's video above the joined video, top band at real size (crops).
import sys, subprocess, numpy as np
from PIL import Image, ImageDraw, ImageFont
P55, O1 = sys.argv[1:3]; P54 = '/dev/shm/thu4/thursday4-silent-words-crf28.mp4'; W, H = 960, 540
f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 14); fb = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 15); WH = (255, 255, 255); YE = (255, 220, 0)
def grab(v, frames):
    idx = sorted(set(x // 2 for x in frames)); sel = '+'.join(f'eq(n,{i})' for i in idx)
    r = subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-i', v, '-vf', f"select='{sel}'", '-vsync', '0', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True); assert r.returncode == 0 and len(r.stdout) == len(idx) * W * H * 3
    a = np.frombuffer(r.stdout, np.uint8).reshape(len(idx), H, W, 3); return {2 * i: Image.fromarray(a[k]) for k, i in enumerate(idx)}
G = [([2356, 2358, 2360], 480, 'the row leaves at the top right. 2358 is the last picture that differs; on 2360 the drawn file equals Thursday\'s to the bit.'),
     ([13562, 13564, 13566], 0, 'the row and heading leave at the top left. 13564 is the last picture that differs; on 13566 the drawn file equals Thursday\'s to the bit.'),
     ([13670, 13672, 13674], 0, 'the row and heading come in at the top left. 13672 is the first picture that differs; on 13670 the drawn file equals Thursday\'s to the bit.')]
fr = [x for g in G for x in g[0]]; a, b = grab(P54, fr), grab(P55, fr); BH = 84; CW = 480
S = Image.new('RGB', (3 * CW + 20, 44 + 3 * (22 + 2 * (BH + 20) + 6)), (24, 24, 24)); d = ImageDraw.Draw(S)
d.text((8, 4), 'SEAM SHEET FOR ORDER 638: the three named stretch ends, from the two videos as coded, with the words laid (draft, 960 by 540). Real size,', font=fb, fill=WH)
d.text((8, 23), 'NOT the whole top band: each crop is 480 px wide, rows 0 to 83 (the side of the frame where the px differ). The label stands UNDER its crop.', font=fb, fill=WH)
y = 44
for frames, x0, what in G:
    t = f'Played {frames[0]}, {frames[1]}, {frames[2]} (columns {x0} to {x0+CW-1}): {what}'; assert f.getlength(t) <= 3 * CW, t
    d.text((8, y), t, font=f, fill=WH); y += 22
    for lab, src in [("Thursday's video (Preview 54)", a), ('the joined video (Preview 55)', b)]:
        for k, x in enumerate(frames):
            S.paste(src[x].crop((x0, 0, x0 + CW, BH)), (8 + k * (CW + 2), y)); d.text((8 + k * (CW + 2), y + BH + 1), f'played {x}, {lab}', font=f, fill=YE)
        y += BH + 20
    y += 6
S.save(O1); print(O1, S.size, S.size[0] * S.size[1], 'OVER THE CAP' if S.size[0] * S.size[1] >= 1150000 else 'under 1.15 MP')
