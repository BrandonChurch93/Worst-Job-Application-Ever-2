import sys, glob, os
from PIL import Image, ImageDraw, ImageFont
src, dst, w = sys.argv[1], sys.argv[2], int(sys.argv[3])
os.makedirs(dst, exist_ok=True)
font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', max(14, w // 40))
for i, f in enumerate(sorted(glob.glob(src + '/f*.png'))):
    n = int(os.path.basename(f)[1:-4]) - 3516
    im = Image.open(f).convert('RGB')
    im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    d = ImageDraw.Draw(im)
    t = f'piece 2   n {n}' if n < 472 else f'piece 3   n {n}'
    b = d.textbbox((0, 0), t, font=font)
    d.rectangle([8, 8, 8 + b[2] + 12, 8 + b[3] + 10], fill=(0, 0, 0))
    d.text((14, 11), t, font=font, fill=(255, 255, 255))
    im.save(f'{dst}/p{i:04d}.png')
print(i + 1)
