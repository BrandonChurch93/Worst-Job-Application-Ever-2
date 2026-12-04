# final-sheet.py FILM.mp4 OUT.png : 24 pictures spread evenly across the film, 6 across, 256x144 each, film frame number in the corner.
import subprocess, sys
from PIL import Image, ImageDraw, ImageFont
film, out = sys.argv[1], sys.argv[2]
N = 5666; font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf', 11)
sheet = Image.new('RGB', (1536, 576), 'black')
for k in range(24):
    i = round((k + 0.5) * N / 24)
    raw = subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-ss', f'{i / 30 + 0.001:.4f}', '-i', film, '-frames:v', '1', '-vf', 'scale=256:144:flags=lanczos', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], check=True, capture_output=True).stdout
    im = Image.frombytes('RGB', (256, 144), raw); d = ImageDraw.Draw(im); t = f'frame {2 * i}  {i / 30:.1f} s'
    w = d.textlength(t, font=font); d.rectangle([0, 129, w + 8, 144], fill='black'); d.text((4, 130), t, fill='white', font=font)
    sheet.paste(im, ((k % 6) * 256, (k // 6) * 144))
sheet.save(out); print(sheet.size, sheet.size[0] * sheet.size[1] / 1e6, 'MP')
