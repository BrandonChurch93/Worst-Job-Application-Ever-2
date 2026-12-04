#!/usr/bin/env python3
# mk.py FILM HELD OUT.jpg TITLE : the fight's pass-7 sheet (fight director 9:04 Dec 4): <= 48 tiles, < 700 KB, letters >= 14 px;
# under each tile bar, beat and film number; pass 6's named beats + 55.3 + the film frames he named; near-twins of bars 5-20 dropped (fill = middle of the widest gap).
import sys, os, math, subprocess
from PIL import Image, ImageDraw, ImageFont
film, held, out, title = sys.argv[1], int(sys.argv[2]), sys.argv[3], sys.argv[4]
BEAT = 0.476249 * 60; LAST = 5826; OFF = 7004
def K(bar, beat): return (bar - 5) * 4 + beat - 1
def drawn(f): return min(LAST, 6 * math.ceil(f / 6))          # first drawn scene frame on or after f
beats = [(17,2),(18,1),(23,1),(23,2),(23,3),(29,1),(30,3),(30,3.5),(30,4),(32,4),(41,1),(46,1),(51,3),(52,1),(52,4),(53,1),(53,2),(53,3),(54,1),(54,4),(55,1),(55,2),(55,3),(55,4)]
films = [10190, 10196, 10202, 10214, 12312, 12320, 12548, 12560, 12566, 12590, 12620, 12632]
n = {drawn(round(K(*x) * BEAT)) for x in beats} | {drawn(f - OFF) for f in films} | {LAST}
moved = [(f, drawn(f - OFF) + OFF) for f in films if drawn(f - OFF) + OFF != f]
while len(n) < 48:                                             # fill: the whole beat nearest the middle of the widest gap
    s = sorted(n | {0}); g = max(range(len(s) - 1), key=lambda i: s[i + 1] - s[i]); mid = (s[g] + s[g + 1]) / 2
    c = drawn(round(round(mid / BEAT) * BEAT))
    if c in n: c = drawn(mid)
    if c in n: break
    n.add(c)
n = sorted(n); idx = [held + x // 6 for x in n]; assert len(n) <= 48 and len(set(idx)) == len(idx), len(n)
def lab(x):
    if x == LAST: return "the last picture"
    k = int((x + 0.5) / BEAT); return f"bar {5 + k // 4}, beat {1 + k % 4}"
TW, TH, LH, COLS, HEAD = 160, 90, 38, 7, 100
sel = '+'.join(f'eq(n,{i})' for i in idx)
d = out + '.tiles'; os.makedirs(d, exist_ok=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', film, '-vf', f"select='{sel}',scale={TW}:{TH}:flags=lanczos", '-vsync', '0', f'{d}/t%02d.png'], check=True)
B = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'; R = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
fb = ImageFont.truetype(B, 14); fh = ImageFont.truetype(B, 17); fr_ = ImageFont.truetype(R, 14)
rows = math.ceil(len(n) / COLS); W = TW * COLS; H = HEAD + rows * (TH + LH) + 4; bg = (244, 242, 236)
im = Image.new('RGB', (W, H), bg); dr = ImageDraw.Draw(im)
dr.text((8, 4), title, font=fh, fill=(20, 20, 20)); assert dr.textlength(title, font=fh) < W - 10, title
for i, t in enumerate(["In the order of the music, bars 5 to 55, left to right and top to bottom.",
                       "Under each picture: the bar and beat it falls in, and below that its frame number in the film.",
                       "A draft draws every sixth frame; a picture asked by its beat is the first one drawn on or after that beat.",
                       "Stills cannot show how it moves."]):
    dr.text((8, 27 + 17 * i), t, font=fr_, fill=(40, 40, 40)); assert dr.textlength(t, font=fr_) < W - 10, t
for t, x in enumerate(n):
    px = (t % COLS) * TW; py = HEAD + (t // COLS) * (TH + LH)
    im.paste(Image.open(f'{d}/t{t+1:02d}.png').convert('RGB'), (px, py))
    dr.text((px + 4, py + TH + 1), lab(x), font=fb, fill=(20, 20, 20)); dr.text((px + 4, py + TH + 18), f"film {x + OFF}", font=fr_, fill=(20, 20, 20))
for c in range(1, COLS): dr.line([(c * TW, HEAD), (c * TW, H)], fill=bg, width=2)
for q in (92, 88, 84, 80, 76, 72, 68, 64, 60):
    im.save(out, quality=q, optimize=True, subsampling=0 if q > 76 else 2)
    if os.path.getsize(out) < 690000: break
print(im.size, round(W * H / 1e6, 3), 'megapixels, quality', q, os.path.getsize(out), 'bytes', len(n), 'tiles')
print('asked film frames not on the every-sixth grid -> shown:', moved)
print(' '.join(f'{lab(x).replace("bar ","").replace(", beat ",".")}:{x + OFF}' for x in n))
