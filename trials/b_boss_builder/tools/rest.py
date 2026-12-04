import sys, numpy as np
from PIL import Image
d, a, b = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
L = lambda p: np.asarray(Image.open(f'{d}/f-{p:05d}.png').convert('L'), dtype=np.int16)[:, 250:]
out = []
for p in range(a, b, 2):
    try: out.append(f'{p + 391}-{p + 393}:{int((np.abs(L(p) - L(p + 2)) >= 40).sum())}')
    except FileNotFoundError: break
print(' '.join(out))
