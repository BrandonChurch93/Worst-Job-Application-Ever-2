import sys, numpy as np
from PIL import Image
d, a, b, x0, y0, x1, y1 = sys.argv[1], *[int(v) for v in sys.argv[2:8]]
L = lambda p: np.asarray(Image.open(f'{d}/f-{p:05d}.png').convert('L'), dtype=np.int16)[y0:y1, x0:x1]
out = []
for p in range(a, b, 2):
    try: out.append(f'{p + 391}-{p + 393}:{int((np.abs(L(p) - L(p + 2)) >= 40).sum())}')
    except FileNotFoundError: break
print(f'box x {x0}-{x1} y {y0}-{y1} = {(x1 - x0) * (y1 - y0)} px |', ' '.join(out))
