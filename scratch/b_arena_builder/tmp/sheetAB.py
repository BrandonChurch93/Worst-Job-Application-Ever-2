# usage: sheetAB.py : sheet A (the walk) from the session's finished pictures; cap, ring and words against the rehearsal pictures of the tip where both stand
import glob, os, numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as ni
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 12)
S = '/tmp/slice-12226/frames/'; T = '/tmp/slice-12196/frames/'
fs = sorted(glob.glob(S + 'f-*.png'))[:-1]; num = lambda p: int(os.path.basename(p)[2:7])
walk = [p for p in fs if num(p) >= 12596]; print('finished pictures', len(fs), 'of the walk from played 12596:', len(walk), 'last', num(walk[-1]))
pick = [walk[round(i * (len(walk) - 1) / 5)] for i in range(6)]
tw, th, lab = 480, 270, 16
im = Image.new('RGB', (3 * tw, 2 * (th + lab)), (17, 17, 17)); d = ImageDraw.Draw(im)
for i, p in enumerate(pick):
    x = (i % 3) * tw; y = (i // 3) * (th + lab)
    im.paste(Image.open(p).convert('RGB').resize((tw, th), Image.LANCZOS), (x, y + lab)); d.text((x + 4, y + 1), 'played %d, whole frame, draft' % num(p), font=F, fill=(255, 255, 255))
im.save('/tmp/sheetA-thursday-session-the-walk.png'); print(im.size, [num(p) for p in pick])
L = lambda p: np.asarray(Image.open(p).convert('RGB')).astype(int)
for p in walk[::5] + [walk[-1]]:
    q = T + os.path.basename(p)
    if not os.path.exists(q): continue
    a, b = L(p), L(q); R, G, B = b[..., 0], b[..., 1], b[..., 2]
    cap = (R > 200) & (G > 80) & (G < 140) & (B < 60); lab_, n = ni.label(cap)
    if not n: print(num(p), 'no cap found'); continue
    k = 1 + int(np.argmax(ni.sum(cap, lab_, range(1, n + 1)))); body = lab_ == k; ys, xs = np.nonzero(body)
    x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max(); dd = np.abs(a - b).max(axis=2)
    box = dd[y0:y1 + 1, x0:x1 + 1]; ring = dd[max(0, y0 - 10):y1 + 11, max(0, x0 - 10):x1 + 11]
    line = '%d cap %d px at x %d to %d, y %d to %d: own px %d differ (largest %d), box %d, box with 10 px ring %d (largest %d)' % (num(p), body.sum(), x0, x1, y0, y1, (dd[body] > 0).sum(), dd[body].max(), (box > 0).sum(), (ring > 0).sum(), ring.max())
    if num(p) >= 12675: w = dd[76:121, 545:781]; line += ' | words box %d px (largest %d)' % ((w > 0).sum(), w.max())
    near = dd[max(0, y0 - 62):y1 + 63, max(0, x0 - 62):x1 + 63]; line += ' | within 62 px of the cap %d px, by over 24: %d | whole frame %d, by over 24: %d' % ((near > 0).sum(), (near > 24).sum(), (dd > 0).sum(), (dd > 24).sum())
    print(line)
