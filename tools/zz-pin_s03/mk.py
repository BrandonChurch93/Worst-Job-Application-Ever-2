import sys, os, subprocess, shutil
from PIL import Image, ImageDraw, ImageFont
src, name, a, b, step, fps = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), int(sys.argv[5]), sys.argv[6]
OUT = '/home/user/workspace/out'
tmp = f'/tmp/lab_{name}'; shutil.rmtree(tmp, ignore_errors=True); os.makedirs(tmp)
font = ImageFont.truetype('/usr/share/fonts/truetype/lato/Lato-Medium.ttf', 26)
ns = list(range(a, b + 1, step)); k = 0
for n in ns:
    p = f'{src}/f{n + 3516:06d}.png'
    if not os.path.exists(p): print('MISSING', n); continue
    im = Image.open(p).convert('RGB'); d = ImageDraw.Draw(im)
    t = f'piece 3   n {n + int(os.environ.get("OFF", "0"))}'
    w = d.textlength(t, font=font)
    d.rectangle([12, 12, 12 + w + 20, 12 + 40], fill=(0, 0, 0))
    d.text((22, 16), t, font=font, fill=(255, 255, 255))
    im.save(f'{tmp}/{k:04d}.png'); k += 1
film = f'{OUT}/{name}.mp4'
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', fps, '-i', f'{tmp}/%04d.png', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '16', '-an', film], check=True)
cols = int(sys.argv[7]) if len(sys.argv) > 7 else 6
rows = -(-k // cols)
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f'{tmp}/%04d.png', '-vf', f'scale=480:270,tile={cols}x{rows}', '-frames:v', '1', f'{OUT}/{name}-sheet.png'], check=True)
print(film, k, 'pictures')
