import sys, glob, os, subprocess
from PIL import Image, ImageDraw, ImageFont
src, out, start = sys.argv[1], sys.argv[2], int(sys.argv[3])
fs = sorted(glob.glob(src + '/*.png'))
tmp = '/tmp/clipframes'; os.system('rm -rf ' + tmp); os.makedirs(tmp)
font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 22)
k = 0
for f in fs:
    n = int(os.path.basename(f)[1:7]) - 3516
    if n < start: continue
    im = Image.open(f).convert('RGB').resize((960, 540))
    d = ImageDraw.Draw(im)
    t = 'piece 5   %d' % n
    w = d.textlength(t, font=font)
    d.rectangle((8, 8, 8 + w + 16, 40), fill=(0, 0, 0))
    d.text((16, 11), t, fill=(255, 255, 255), font=font)
    im.save('%s/%03d.png' % (tmp, k)); k += 1
subprocess.check_call(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', '5', '-i', tmp + '/%03d.png', '-an', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', '-r', '30', out])
print(k, 'pictures', out, os.path.getsize(out))
