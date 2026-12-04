# usage: eval14.py TAG : draft 14's counts on 10250 and 10370 and three views
import sys
from PIL import Image
import numpy as np
T = sys.argv[1]
def red(a): return (a[..., 0] > 140) & (a[..., 0] > 1.6 * a[..., 2])
a = np.asarray(Image.open('/tmp/p197-10250-%s.png' % T).convert('RGB')).astype(int)
b = np.asarray(Image.open('/tmp/p197-10370-%s.png' % T).convert('RGB')).astype(int)
ra, rb = red(a), red(b)
for nm, (x0, x1, y0, y1) in (('UPRIGHT x 250 to 330, y 150 to 340', (250, 330, 150, 340)), ('A fork x 290 to 420, y 395 to 520', (290, 420, 395, 520)), ('B north seam x 540 to 760, y 8 to 40', (540, 760, 8, 40)), ('D top left x 384 to 576, y 0 to 90', (384, 576, 0, 90)), ('C scorch x 760 to 900, y 200 to 300', (760, 900, 200, 300))):
    n0, n1 = int(ra[y0:y1, x0:x1].sum()), int(rb[y0:y1, x0:x1].sum())
    br = []
    for x in (a, b):
        s = x[y0:y1, x0:x1]; br.append(int(((s[..., 0] > 220) & (s[..., 1] > 90) & (s[..., 2] < 90)).sum()))
    print(T, nm, '| red px 10250:', n0, '10370:', n1, '= %.0f in 100' % (100 * n1 / max(1, n0)), '| bright melt px', br[0], br[1])
s = Image.new('RGB', (1500, 1160))
for i, f in enumerate((10250, 10370)):
    im = Image.open('/tmp/p197-%d-%s.png' % (f, T)).convert('RGB')
    s.paste(im.crop((200, 120, 450, 540)).resize((750, 1260), Image.LANCZOS).crop((0, 0, 750, 1160)), (i * 750, 0))
s.save('/tmp/up4.png')
s = Image.new('RGB', (1536, 720))
for i, f in enumerate((10250, 10370)):
    im = Image.open('/tmp/p197-%d-%s.png' % (f, T)).convert('RGB')
    s.paste(im.crop((384, 0, 768, 90)).resize((1536, 360), Image.LANCZOS), (0, i * 360))
s.save('/tmp/top2.png')
s = Image.new('RGB', (1508, 580))
for i, f in enumerate((10250, 10370)):
    im = Image.open('/tmp/p197-%d-%s.png' % (f, T)).convert('RGB')
    s.paste(im.crop((290, 395, 440, 540)).resize((750, 725), Image.LANCZOS).crop((0, 0, 750, 580)), (i * 758, 0))
s.save('/tmp/se2.png')
