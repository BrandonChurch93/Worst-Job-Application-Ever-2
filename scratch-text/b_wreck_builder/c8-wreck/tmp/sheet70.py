# python3 tmp/sheet70.py OUT JOINDIR MINEDIR f1,f2,... [title]: up to six tiles; each: my frame whole at half size, under it the Submit button at real size, the join's beside mine, and the counts
import sys, math
from PIL import Image, ImageDraw, ImageFont
sys.path.insert(0, '/home/user/workspace/wja-scratch/c8/wreck/tmp')
from m70 import measure
OUT, J, M = sys.argv[1], sys.argv[2], sys.argv[3]; frames = [int(x) for x in sys.argv[4].split(',')]
title = sys.argv[5] if len(sys.argv) > 5 else ''
GONE = 10046
heat = lambda f: 0.2 + 0.8 * math.exp(-(f - GONE) / 150) if f >= GONE else 1
F = lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', s)
TW, TH, BH, LH = 480, 270, 74, 44
cols = 3; rows = (len(frames) + cols - 1) // cols; top = 22 if title else 0
S = Image.new('RGB', (TW * cols, top + rows * (TH + BH + LH)), (18, 18, 20)); d = ImageDraw.Draw(S)
if title: d.text((6, 3), title, font=F(13), fill=(255, 255, 255))
lines = []
for i, f in enumerate(frames):
    x, y = (i % cols) * TW, top + (i // cols) * (TH + BH + LH)
    m = Image.open(f'{M}/f{f}.png').convert('RGB'); j = Image.open(f'{J}/f{f}.png').convert('RGB')
    o = measure(f'{J}/f{f}.png', f'{M}/f{f}.png')
    S.paste(m.resize((TW, TH), Image.LANCZOS), (x, y))
    d.rectangle((x, y, x + 232, y + 16), fill=(0, 0, 0)); d.text((x + 4, y + 2), f'film frame {f}, mine, whole, half size', font=F(11), fill=(255, 255, 0))
    x0, y0, x1, y1 = o['box']; cx, cy = (x0 + x1) // 2, (y0 + y1) // 2; box = (cx - 108, cy - 37, cx + 108, cy + 37)
    S.paste(j.crop(box), (x + 16, y + TH)); S.paste(m.crop(box), (x + 248, y + TH))
    d.rectangle((x + 16, y + TH, x + 16 + 112, y + TH + 13), fill=(0, 0, 0)); d.text((x + 19, y + TH + 1), 'join, real size', font=F(10), fill=(255, 255, 0))
    d.rectangle((x + 248, y + TH, x + 248 + 112, y + TH + 13), fill=(0, 0, 0)); d.text((x + 251, y + TH + 1), 'mine, real size', font=F(10), fill=(255, 255, 0))
    ty = y + TH + BH
    W = (235, 235, 235); e, r = o['f_edge'], o['f_ring']
    d.text((x + 4, ty), f'{f}, heat {heat(f):.2f}. Differing film px: face {o["f_face"][0]} of {o["f_face"][1]}; word {o["f_word"][0]} of {o["f_word"][1]};', font=F(10), fill=W)
    d.text((x + 4, ty + 10), f'cap rim+slit+housing {e[0]} of {e[1]} ({e[3]} up>8); ground 10 px round it {r[2]} of {r[1]} up>8;', font=F(10), fill=W)
    d.text((x + 4, ty + 20), f'letters {o["letters"]} of {o["letterspx"]}; ground 10 px round them {o["words_up"]} of {o["words10px"]} up>8;', font=F(10), fill=W)
    a = 'figure not found.' if o['arrow'] is None else f'figure {o["arrow"]} of {o["arrowpx"]}; ground 10 px round him {o["arrow_up"]} of {o["arrow10px"]} up>8.'
    d.text((x + 4, ty + 30), a, font=F(10), fill=W)
    lines.append((f, o))
S.save(OUT); print(S.size, S.size[0] * S.size[1] / 1e6, 'MP')
for f, o in lines: print(f, {k: (round(float(v), 1) if k in ('mean', 'jmean') else v) for k, v in o.items() if k not in ('box', 'abox')})
