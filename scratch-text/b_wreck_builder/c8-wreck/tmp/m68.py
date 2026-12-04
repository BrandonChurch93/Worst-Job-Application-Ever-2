# python3 tmp/m68.py DIR [frames]: the critic's measures on the sheet's cut (620 by 364 film px of the draft) of each frame
import sys
from PIL import Image
import numpy as np
from scipy import ndimage as nd
D = sys.argv[1]; frames = [int(x) for x in sys.argv[2].split(',')] if len(sys.argv) > 2 else [10106, 10166, 10250]
crop = {10106: (250, 150), 10166: (300, 170), 10250: (330, 170)}
for f in frames:
    im = Image.open(f'{D}/f{f}.png').convert('RGB'); a = np.asarray(im).astype(float)
    x, y = crop.get(f, (330, 170)); t = a[y:y + 364, x:x + 620]
    R, G, B = t[..., 0], t[..., 1], t[..., 2]
    org = (R > 180) & (G > 60) & (G < 170) & (B < 90); lab, n = nd.label(org); sz = nd.sum(org, lab, range(1, n + 1)); k = sz.argmax() + 1
    btn = nd.binary_dilation(lab == k, iterations=8)
    reg = ~btn; reg[:, :max(0, 450 - x)] = False
    deep = (R > 150) & (G < 95) & (B < 50) & reg
    orange = (R > 180) & (G >= 95) & (G < 175) & (B < 110) & reg
    yellow = (R > 220) & (G >= 175) & (B < 150) & reg
    dark = (t.mean(2) < 60)
    print(f, 'whole-frame mean %.1f' % a.mean(), '| cut: darker than 60: %.1f in 100' % (100 * dark.mean()), '| deep red px', int(deep.sum()), 'orange px', int(orange.sum()), 'yellow px', int(yellow.sum()))
