#!/usr/bin/env python3
# mk.py FILM HELD OUT.jpg TITLE : the fight's sheet for the lead's status (fight director 6:12): 48 tiles, 7 columns, bar and beat under each.
import sys, os, math, subprocess
from PIL import Image, ImageDraw, ImageFont
film, held, out, title = sys.argv[1], int(sys.argv[2]), sys.argv[3], sys.argv[4]
BEAT = 0.476249 * 60
a = [round(i * 160 / 27) for i in range(28)]                       # bars 5 to 45: from 5.1 to 45.1, spread evenly
b = [k for k in range(164, 204, 2) if k not in (176, 190)] + [191, 193]; b.sort()   # bars 46 to 55, with 46.1 51.3 52.1 52.4 53.1 53.2 53.3 54.1 55.1 55.3
need = {(46,1),(51,3),(52,1),(52,4),(53,1),(53,2),(53,3),(54,1),(55,1),(55,3)}
ks = a + b; assert len(a) == 28 and len(b) == 20 and len(set(ks)) == 48
lab = [(5 + k // 4, 1 + k % 4) for k in ks]; assert need <= set(lab), need - set(lab)
fr = [round(k * BEAT) for k in ks]; n = [6 * math.ceil(f / 6) for f in fr]; idx = [held + x // 6 for x in n]
assert max(n) <= 5826 and len(set(idx)) == 48
TW, TH, LH, COLS, HEAD = 176, 99, 18, 7, 62
sel = '+'.join(f'eq(n,{i})' for i in idx)
d = out + '.tiles'; os.makedirs(d, exist_ok=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', film, '-vf', f"select='{sel}',scale={TW}:{TH}:flags=lanczos", '-vsync', '0', f'{d}/t%02d.png'], check=True)
B = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'; R = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
fb = ImageFont.truetype(B, 12); fh = ImageFont.truetype(B, 16); fr_ = ImageFont.truetype(R, 12)
W = TW * COLS; H = HEAD + 7 * (TH + LH) + 4; bg = (244, 242, 236)
im = Image.new('RGB', (W, H), bg); dr = ImageDraw.Draw(im)
dr.text((8, 5), title, font=fh, fill=(20, 20, 20))
dr.text((8, 27), "Rows 1 to 4: bars 5 to 45 of the music, about every sixth beat. Rows 5 to 7: bars 46 to 55, the finish. Under each picture: its bar and beat.", font=fr_, fill=(40, 40, 40))
dr.text((8, 43), "Each is the first drawn picture on or after its beat (a draft draws every sixth frame, so up to a twelfth of a second after). Stills cannot show how it moves.", font=fr_, fill=(40, 40, 40))
for t in range(48):
    x = (t % COLS) * TW; y = HEAD + (t // COLS) * (TH + LH)
    im.paste(Image.open(f'{d}/t{t+1:02d}.png').convert('RGB'), (x, y))
    dr.text((x + 5, y + TH + 2), f"bar {lab[t][0]}, beat {lab[t][1]}", font=fb, fill=(20, 20, 20))
for c in range(1, COLS): dr.line([(c * TW, HEAD), (c * TW, H)], fill=bg, width=2)
for q in (92, 88, 84, 80, 76, 72, 68, 64, 60):
    im.save(out, quality=q, optimize=True, subsampling=0 if q > 76 else 2)
    if os.path.getsize(out) < 690000: break
print(im.size, round(W * H / 1e6, 3), 'megapixels, quality', q, os.path.getsize(out), 'bytes')
print(' '.join(f'{l[0]}.{l[1]}:n{x}(beat frame {f})' for l, x, f in zip(lab, n, fr)))
