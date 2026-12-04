# python3 pipeline/c8s/email-arrow.py <tag> <from> <to> [x0 y0 x1 y1] : where the arrow stands on each kept frame of the rise, measured on the picture.
# The arrow's outline is the only near-black thing in the window (the label "Email" is left out), so the middle of the box round the largest near-black body is his centre.
import sys
import numpy as np
from scipy import ndimage
from PIL import Image
tag, a, b = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
X0, Y0, X1, Y1 = 130, 292, 470, 600
# An optional window (x0 y0 x1 y1) for other parts of the scene, where the label is not in the way
WINDOW = len(sys.argv) > 7
if WINDOW: X0, Y0, X1, Y1 = (int(v) for v in sys.argv[4:8])
first = None
for n in range(a, b + 1):
    im = np.asarray(Image.open(f'out/work/email/{tag}/f{n:05d}.png').convert('L')).astype(int)
    w = im[Y0:Y1, X0:X1] < 70
    if not WINDOW: w[366 - Y0:392 - Y0, 0:185 - X0] = False
    lab, many = ndimage.label(ndimage.binary_dilation(w, iterations=2))
    if many:
        sizes = ndimage.sum(w, lab, range(1, many + 1))
        if WINDOW:
            # Among the keys: the gaps between caps are long and flat, his outline is neither
            for k, box in enumerate(ndimage.find_objects(lab)):
                if box[0].stop - box[0].start < 34 or box[1].stop - box[1].start > 150: sizes[k] = 0
        w = w & (lab == 1 + int(np.argmax(sizes)))
    ys, xs = np.nonzero(w)
    if len(xs) < 40:
        print(f'{n}  no arrow found')
        continue
    cx, cy = (xs.min() + xs.max()) / 2 + X0, (ys.min() + ys.max()) / 2 + Y0
    if first is None: first = (cx, cy)
    shade = im[int(cy) + 10:int(cy) + 70, int(cx) + 10:int(cx) + 80]
    print(f'{n}  centre {cx:6.1f}, {cy:6.1f}   from the first frame {cx - first[0]:+6.1f}, {cy - first[1]:+6.1f}   outline box {xs.max() - xs.min() + 1} x {ys.max() - ys.min() + 1}   outline px {len(xs)}   shade px (darker than 205, lower right of him) {(shade < 205).sum() - (shade < 70).sum()}')
