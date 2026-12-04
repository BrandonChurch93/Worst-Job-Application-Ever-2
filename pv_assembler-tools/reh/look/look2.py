# look2.py FILM TAG : as look.py but quick (seeks by time; the file has a key frame every 30 pictures). Rows of crops at real size from the JOINED file, six pictures in a row over each failing seam.
import sys, subprocess, os
from PIL import Image, ImageDraw, ImageFont
film, tag = sys.argv[1], sys.argv[2]; f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 13)
for seam, box in ((10056, (280, 380, 680, 540)), (10854, (430, 120, 830, 280)), (10866, (430, 120, 830, 280)), (12712, (280, 180, 680, 420))):
    n = seam // 2; ims = []
    subprocess.run(['nice', '-n', '19', 'ffmpeg', '-nostdin', '-v', 'error', '-y', '-ss', f'{(n - 3) / 30 - 0.016:.4f}', '-i', film, '-frames:v', '6', '-start_number', '0', f'{tag}-{seam}-%d.png'], check=True)
    for i, k in enumerate(range(n - 3, n + 3)): ims.append((k * 2, Image.open(f'{tag}-{seam}-{i}.png').convert('RGB').crop(box)))
    w, h = box[2] - box[0], box[3] - box[1]
    s = Image.new('RGB', (w * 3 + 20, (h + 20) * 2), (0, 0, 0)); d = ImageDraw.Draw(s)
    for i, (fr, im) in enumerate(ims):
        x, y = (i % 3) * (w + 10), (i // 3) * (h + 20)
        s.paste(im, (x, y + 20)); d.text((x + 4, y + 3), f'played {fr}' + ('  <- first of the range from %d' % seam if fr == seam and seam != 10866 else ''), font=f, fill=(255, 255, 255))
    out = f'{tag}-look-{seam}.png'; s.save(out); print(out, s.size)
