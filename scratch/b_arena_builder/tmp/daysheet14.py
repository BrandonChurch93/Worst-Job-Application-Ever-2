# usage: daysheet14.py TAG NUM : day seams draft 14 (sheets NUMa, NUMb, NUMc)
from PIL import Image, ImageDraw
import sys, os
sys.path.insert(0, '/tmp')
from sheet76 import font
T, NUM = sys.argv[1:3]; HH = 46
def lab(d, x, y, t):
    d.rectangle((x, y, x + len(t) * 7 + 12, y + 18), fill=(0, 0, 0)); d.text((x + 4, y + 2), t, font=font(11), fill=(255, 220, 150))
def head(d, lines, W):
    for i, t in enumerate(lines):
        assert d.textlength(t, font=font(12)) < W - 12, (round(d.textlength(t, font=font(12))), W, t)
        d.text((8, 4 + 14 * i), t, font=font(12), fill=(240, 240, 240))
L2 = "Tree /tmp/c8s-j15 = join cb4be3a6 + sky far-strike patch + my flank + day seams draft 14, uncommitted."
L3 = "Light: the day back after the blast (the walk). Draft tier, 960. The wreck helper's heat bed is NOT on here."
im = lambda f, t: Image.open(f'/tmp/p197-{f}-{t}.png').convert('RGB')
def save(S, n):
    S.save(f'/tmp/c8s-arena-sheet{NUM}{n}.png', optimize=True); mp = S.size[0] * S.size[1] / 1e6
    assert mp <= 1.15, mp
    print(NUM + n, S.size, round(mp, 3), os.path.getsize(f'/tmp/c8s-arena-sheet{NUM}{n}.png'))
# a: three wholes from the walk's lens
W = 960; S = Image.new('RGB', (W, HH + 2 * 540), (16, 16, 18)); d = ImageDraw.Draw(S)
head(d, [f"ARENA sheet {NUM}a: DAY SEAMS DRAFT 14, whole at 960, one lens: 10140 (above), 10370 the press (below). SCRATCH ONLY.", L2, L3], W)
S.paste(im(10140, T), (0, HH)); S.paste(im(10370, T), (0, HH + 540)); lab(d, 0, HH, "10140 draft 14 (the lens here lies within 8 px of the press's)"); lab(d, 0, HH + 540, "10370 draft 14, the press")
save(S, 'a')
W = 960; S = Image.new('RGB', (W, HH + 2 * 540), (16, 16, 18)); d = ImageDraw.Draw(S)
head(d, [f"ARENA sheet {NUM}b: DAY SEAMS DRAFT 14, whole at 960, the same lens: 10250 (above), 10310 (below). SCRATCH ONLY.", L2, L3], W)
S.paste(im(10250, T), (0, HH)); S.paste(im(10310, T), (0, HH + 540)); lab(d, 0, HH, "10250 draft 14"); lab(d, 0, HH + 540, "10310 draft 14")
save(S, 'b')
# c: 10250 cuts against draft 13: the upright and the south reach at 3 times
W = 1200; S = Image.new('RGB', (W, HH + 570 + 330), (16, 16, 18)); d = ImageDraw.Draw(S)
head(d, [f"ARENA sheet {NUM}c: DAY SEAMS DRAFT 14 on 10250, CUTS at 3 times: draft 14 (left), draft 13c of sheet 108 (right). SCRATCH ONLY.", L2, L3], W)
for i, (t, n) in enumerate(((T, 'draft 14'), ('D13c', 'draft 13c'))):
    x = im(10250, t)
    S.paste(x.crop((230, 150, 330, 340)).resize((300, 570), Image.LANCZOS), (i * 600, HH)); lab(d, i * 600, HH, n + ": the upright, x 230 to 330, y 150 to 340")
    S.paste(x.crop((330, 0, 430, 190)).resize((300, 570), Image.LANCZOS), (i * 600 + 300, HH)); lab(d, i * 600 + 300, HH, n + ": top left seams, x 330 to 430, y 0 to 190")
    S.paste(x.crop((270, 430, 470, 540)).resize((600, 330), Image.LANCZOS), (i * 600, HH + 570)); lab(d, i * 600, HH + 570, n + ": the fork and the south reach, x 270 to 470, y 430 to 540")
save(S, 'c')
# d: the fade, four frames, three cuts at 2 times
W = 1200; S = Image.new('RGB', (W, HH + 300 + 380 + 180), (16, 16, 18)); d = ImageDraw.Draw(S)
head(d, [f"ARENA sheet {NUM}d: DAY SEAMS DRAFT 14, THE FADE: 10140, 10250, 10310, 10370; three cuts each at 2 times. SCRATCH ONLY.", L2, L3], W)
for i, f in enumerate((10140, 10250, 10310, 10370)):
    x = im(f, T)
    S.paste(x.crop((290, 395, 440, 540)).resize((300, 290), Image.LANCZOS), (i * 300, HH)); lab(d, i * 300, HH, f"{f}: fork, south east seam")
    S.paste(x.crop((205, 150, 355, 340)).resize((300, 380), Image.LANCZOS), (i * 300, HH + 300)); lab(d, i * 300, HH + 300, f"{f}: the upright")
    S.paste(x.crop((540, 0, 690, 90)).resize((300, 180), Image.LANCZOS), (i * 300, HH + 680)); lab(d, i * 300, HH + 680, f"{f}: seam over the words")
save(S, 'd')
