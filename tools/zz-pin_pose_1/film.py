import sys, glob, os, subprocess, shutil
from PIL import Image, ImageDraw, ImageFont
src, out, first, click, piece = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), sys.argv[5]
fs = sorted(glob.glob(src + '/f*.png'))[:25]
tmp = out + '.frames'
shutil.rmtree(tmp, ignore_errors=True); os.makedirs(tmp)
font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 22)
lab = []
for i, f in enumerate(fs):
    im = Image.open(f).convert('RGB')
    d = ImageDraw.Draw(im)
    n = first + i; k = n - click
    t = f'{piece}  n {n}'
    d.rectangle([0, 0, 210, 30], fill=(0, 0, 0))
    d.text((6, 3), t, font=font, fill=(255, 230, 80) if k == 0 else (255, 255, 255))
    lab.append(im)
seq = lab * 2 + [x for x in lab for _ in range(6)]
for j, im in enumerate(seq):
    im.save(f'{tmp}/g{j:05d}.png')
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', '60', '-i', f'{tmp}/g%05d.png', '-c:v', 'libx264', '-crf', '20', '-pix_fmt', 'yuv420p', out], check=True)
shutil.rmtree(tmp)
print(out, os.path.getsize(out))
