import glob, os, subprocess, shutil, re, sys
from PIL import Image, ImageDraw, ImageFont
src, out, piece, names_s, fast, slow = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4], int(sys.argv[5]), int(sys.argv[6])
names = dict((int(a.split('=')[0]), a.split('=')[1]) for a in names_s.split(',') if a)
fs = sorted(glob.glob(src + '/f*.png'))
tmp = out + '.frames'; shutil.rmtree(tmp, ignore_errors=True); os.makedirs(tmp)
font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 22)
lab = []
for f in fs:
    n = int(re.search(r'f(\d+)\.png', f).group(1)) - 3516
    im = Image.open(f).convert('RGB'); d = ImageDraw.Draw(im)
    t = f'piece {piece}  n {n}' + ('  ' + names[n] if n in names else '')
    d.rectangle([0, 0, 30 + 13 * len(t), 30], fill=(0, 0, 0)); d.text((6, 3), t, font=font, fill=(255, 230, 80) if n in names else (255, 255, 255))
    lab.append(im)
seq = [x for x in lab for _ in range(fast)] + [x for x in lab for _ in range(slow)]
for j, im in enumerate(seq): im.save(f'{tmp}/g{j:05d}.png')
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', '30', '-i', f'{tmp}/g%05d.png', '-c:v', 'libx264', '-crf', '24', '-pix_fmt', 'yuv420p', out], check=True)
shutil.rmtree(tmp); print(out, os.path.getsize(out))
