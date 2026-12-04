import sys, os, json
from PIL import Image, ImageDraw, ImageFont
# qsheet.py OUT SPEC.json : header lines, a grid of real-size crops, optionally one whole frame under it. Every picture carries its film frame.
out, spec = sys.argv[1:3]
S = json.load(open(spec))
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 13); FB = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 13)
cw, ch, cols = S['cw'], S['ch'], S['cols']
es = S['crops']; rows = (len(es) + cols - 1) // cols
W = max(cw * cols, 960 if S.get('whole') else 0)
head = S['head'] + ["trial fist of the resume helper, uncommitted; trial fist light (grey sheen, the sky's edge line on the fist cut to a quarter)"]
HD = 16 * len(head) + 6
H = HD + ch * rows + (540 if S.get('whole') else 0)
sh = Image.new('RGB', (W, H), (16, 16, 16)); dr = ImageDraw.Draw(sh)
for i, t in enumerate(head): dr.text((6, 2 + 16 * i), t, fill=(255, 220, 120) if i == len(head) - 1 else (255, 255, 255), font=F)
for i, e in enumerate(es):
    im = Image.open(e['path']).convert('RGB'); x0, y0 = e['x'], e['y']
    ox, oy = (i % cols) * cw, (i // cols) * ch + HD
    sh.paste(im.crop((x0, y0, x0 + cw, y0 + ch)), (ox, oy))
    t = e['label']; dr.rectangle((ox, oy, ox + 7.6 * len(t) + 8, oy + 17), fill=(0, 0, 0)); dr.text((ox + 4, oy + 1), t, fill=(255, 255, 0), font=FB)
    dr.rectangle((ox, oy, ox + cw - 1, oy + ch - 1), outline=(60, 60, 60))
if S.get('whole'):
    w = S['whole']; im = Image.open(w['path']).convert('RGB'); oy = HD + ch * rows
    sh.paste(im, ((W - 960) // 2, oy)); t = w['label']
    dr.rectangle(((W - 960) // 2, oy, (W - 960) // 2 + 7.6 * len(t) + 8, oy + 17), fill=(0, 0, 0)); dr.text(((W - 960) // 2 + 4, oy + 1), t, fill=(255, 255, 0), font=FB)
sh.save(out); print(sh.size, round(sh.size[0] * sh.size[1] / 1e6, 3), 'MP', os.path.getsize(out))
