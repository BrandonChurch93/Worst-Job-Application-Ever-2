# pairs.py START PREVFIRST : for the start of a boss range at played START: seam count px by px (the previous machine's pictures drawn on, against this machine's first ten)
# and one small three-way picture for the critic: the frame before (START-2, the previous range's last own picture, taken from its clip),
# the first frame as this range drew it (fresh session, film frame 0 first), the same frame as the previous range drew it running on.
import sys, os, glob, tarfile, io, subprocess, numpy as np
from PIL import Image, ImageDraw, ImageFont
S, P = int(sys.argv[1]), int(sys.argv[2]); D = '/tmp/thu/pieces'; O = '/tmp/thu/pairs'; os.makedirs(O, exist_ok=True)
def tar(p):
    d = {}
    with tarfile.open(p) as t:
        for m in t.getmembers(): d[int(m.name.split('-')[1].split('.')[0])] = Image.open(io.BytesIO(t.extractfile(m).read())).convert('RGB')
    return d
on = glob.glob(f'{D}/{P}/on-{S}-*.tar'); fi = glob.glob(f'{D}/{S}/first10-{S}.tar')
if not on or not fi: print(f'SEAM {S}: NOT COUNTED, missing {"the pictures drawn on by " + str(P) if not on else ""} {"the first ten of " + str(S) if not fi else ""}'); sys.exit(1)
a, b = tar(on[0]), tar(fi[0]); both = sorted(set(a) & set(b)); clean = 0; worst = (0, 0, 0)
for f in both:
    d = np.abs(np.asarray(a[f]).astype(int) - np.asarray(b[f]).astype(int)).max(axis=2); n = int((d > 0).sum())
    if n == 0: clean += 1; continue
    ys, xs = np.nonzero(d); n8 = int((d >= 8).sum())
    print(f'  {f}: {n} px differ, largest {int(d.max())} levels, {n8} px at 8 levels or more, box x {xs.min()}-{xs.max()} y {ys.min()}-{ys.max()}')
    if (n8, n) > worst[:2]: worst = (n8, n, f)
print(f'SEAM {S} (drawn on by the range from {P}, against the fresh session from {S}): {clean} of {len(both)} pictures equal to the pixel; frames only in one: {sorted(set(a) ^ set(b))}')
# the frame before: last picture of the previous range's last own clip
cl = sorted(glob.glob(f'{D}/{P}/own-{P}-{S-2}-p*.mp4'), key=lambda p: int(p.split('-p')[-1].split('.')[0]))
before = None
if cl:
    t = f'{O}/before-{S}.png'
    subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-sseof', '-0.2', '-i', cl[-1], '-update', '1', t])
    if os.path.exists(t): before = Image.open(t).convert('RGB')
W, H = 480, 270; sheet = Image.new('RGB', (W * 3, H + 26), (0, 0, 0)); dr = ImageDraw.Draw(sheet); f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 13)
for i, (im, lab) in enumerate([(before, f'{S-2}: the frame before, range from {P} (from its clip)'), (b.get(S), f'{S}: first frame, fresh session (frame 0 first)'), (a.get(S), f'{S}: the same frame, range from {P} running on')]):
    if im is not None: sheet.paste(im.resize((W, H), Image.LANCZOS), (W * i, 26))
    dr.text((W * i + 6, 6), lab if im is not None else lab + ' MISSING', font=f, fill=(255, 255, 255))
out = f'{O}/start-{S}-three-way-half-size.png'; sheet.save(out); print('  sheet', out, os.path.getsize(out), 'bytes')
