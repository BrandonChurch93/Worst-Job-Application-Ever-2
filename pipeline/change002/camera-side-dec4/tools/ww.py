import sys, numpy as np
from PIL import Image
from scipy import ndimage
d = sys.argv[1]
for n in sys.argv[2].split(','):
    a = np.asarray(Image.open(f'{d}/f{int(n):06d}.png').convert('RGB')).astype(int)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    w = (r > 205) & (g > 205) & (b > 195) & (abs(r - b) < 40)
    w[:int(sys.argv[3]) if len(sys.argv) > 3 else 500] = False
    lab, k = ndimage.label(ndimage.binary_closing(w, iterations=2))
    if not k: print(n, 'no white'); continue
    sizes = ndimage.sum(w, lab, range(1, k + 1)); i = int(np.argmax(sizes)) + 1
    ys, xs = np.where(lab == i)
    print(n, 'white', xs.max() - xs.min() + 1, 'wide', ys.max() - ys.min() + 1, 'tall', 'x', xs.min(), xs.max(), 'y', ys.min(), ys.max(), 'px', int(sizes[i - 1]))
