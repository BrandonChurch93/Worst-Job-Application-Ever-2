# look.py FILM : for each failing seam, a row of crops at real size from the JOINED file: three pictures before the seam and three after (frames in a row), for my own eye
import sys, subprocess, os
from PIL import Image, ImageDraw, ImageFont
film = sys.argv[1]; f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 13)
for seam, box in ((10056, (280, 380, 680, 540)), (10854, (430, 120, 830, 280)), (10866, (430, 120, 830, 280)), (12712, (280, 180, 680, 420))):
    n = seam // 2; ims = []
    for k in range(n - 3, n + 3):
        o = f'j-{k*2}.png'
        subprocess.run(['nice', '-n', '19', 'ffmpeg', '-nostdin', '-v', 'error', '-y', '-i', film, '-vf', f'select=eq(n\\,{k})', '-frames:v', '1', '-update', '1', o], check=True)
        ims.append((k * 2, Image.open(o).convert('RGB').crop(box)))
    w, h = box[2] - box[0], box[3] - box[1]
    for half, part in (('a', ims[:3]), ('b', ims[3:])):
        pass
    s = Image.new('RGB', (w * 3 + 20, (h + 20) * 2), (0, 0, 0)); d = ImageDraw.Draw(s)
    for i, (fr, im) in enumerate(ims):
        x, y = (i % 3) * (w + 10), (i // 3) * (h + 20)
        s.paste(im, (x, y + 20)); d.text((x + 4, y + 3), f'played {fr}' + ('  <- first of the range from %d' % seam if fr == seam and seam != 10866 else ''), font=f, fill=(255, 255, 255))
    out = f'look-{seam}.png'; s.save(out); print(out, s.size)
