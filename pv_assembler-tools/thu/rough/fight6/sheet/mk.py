#!/usr/bin/env python3
# mk.py FILM HELD OUT.jpg TITLE : the fight's pass-6 sheet (fight director 7:28): <= 48 tiles, < 700 KB, letters >= 14 px, bar and beat under each; must hold the named beats and the last picture.
import sys, os, math, subprocess
from PIL import Image, ImageDraw, ImageFont
film, held, out, title = sys.argv[1], int(sys.argv[2]), sys.argv[3], sys.argv[4]
BEAT = 0.476249 * 60; LAST = 5826
def K(bar, beat): return (bar - 5) * 4 + beat - 1
need = [(17,2),(18,1),(23,1),(23,2),(23,3),(29,1),(30,3),(30,3.5),(30,4),(32,4),(41,1),(46,1),(51,3),(52,1),(52,4),(53,1),(53,2),(53,3),(54,1),(54,4),(55,1),(55,2),(55,4)]
ks = [K(*x) for x in need]; kmax = K(55, 4); N = 47
d_ = 1
while len(ks) < N and d_ < 400:      # fill evenly over bars 5 to 55, whole beats, not beside a named one
    d_ += 1
    for j in range(d_):
        k = round((j + 0.5) * kmax / d_)
        if len(ks) < N and all(abs(k - x) >= 2 for x in ks): ks.append(k)
ks.sort()
def lab(k):
    bar = 5 + int(k) // 4; beat = 1 + int(k) % 4
    return f"bar {bar}, beat {beat}" + ("+" if k != int(k) else "")
fr = [round(k * BEAT) for k in ks]; n = [min(LAST, 6 * math.ceil(f / 6)) for f in fr]
labs = [lab(k) for k in ks] + ["the last picture"]; n.append(LAST); idx = [held + x // 6 for x in n]
assert len(set(idx)) == len(idx) == 48, (len(idx), len(set(idx)))
TW, TH, LH, COLS, HEAD = 176, 99, 20, 7, 80
sel = '+'.join(f'eq(n,{i})' for i in idx)
d = out + '.tiles'; os.makedirs(d, exist_ok=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', film, '-vf', f"select='{sel}',scale={TW}:{TH}:flags=lanczos", '-vsync', '0', f'{d}/t%02d.png'], check=True)
B = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'; R = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
fb = ImageFont.truetype(B, 14); fh = ImageFont.truetype(B, 17); fr_ = ImageFont.truetype(R, 14)
rows = 7; W = TW * COLS; H = HEAD + rows * (TH + LH) + 4; bg = (244, 242, 236)
im = Image.new('RGB', (W, H), bg); dr = ImageDraw.Draw(im)
dr.text((8, 4), title, font=fh, fill=(20, 20, 20))
for i, t in enumerate(["In the order of the music, bars 5 to 55, left to right and top to bottom. Under each picture: its bar and beat; a plus is half a beat later.",
                       "Each is the first drawn picture on or after its beat (a draft draws every sixth frame, so up to a twelfth of a second after).",
                       "Stills cannot show how it moves."]):
    dr.text((8, 26 + 17 * i), t, font=fr_, fill=(40, 40, 40)); assert dr.textlength(t, font=fr_) < W - 10, t
for t in range(48):
    x = (t % COLS) * TW; y = HEAD + (t // COLS) * (TH + LH)
    im.paste(Image.open(f'{d}/t{t+1:02d}.png').convert('RGB'), (x, y))
    dr.text((x + 4, y + TH + 1), labs[t], font=fb, fill=(20, 20, 20))
for c in range(1, COLS): dr.line([(c * TW, HEAD), (c * TW, H)], fill=bg, width=2)
for q in (92, 88, 84, 80, 76, 72, 68, 64, 60):
    im.save(out, quality=q, optimize=True, subsampling=0 if q > 76 else 2)
    if os.path.getsize(out) < 690000: break
print(im.size, round(W * H / 1e6, 3), 'megapixels, quality', q, os.path.getsize(out), 'bytes')
print(' '.join(f'{l.replace("bar ","").replace(", beat ",".")}:n{x}' for l, x in zip(labs, n)))
