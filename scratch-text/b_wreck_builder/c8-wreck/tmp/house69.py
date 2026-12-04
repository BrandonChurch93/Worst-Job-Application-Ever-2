# python3 tmp/house69.py REF MINE : the housing's own dark px (mean under 55 in REF, within 14 px of the orange, the largest joined piece), without the 2 px next to the orange (the slit through which the ground under the cap shows)
import sys, numpy as np; sys.path.insert(0,'tmp')
from m70 import load, button
from scipy import ndimage as nd
j, m = load(sys.argv[1]), load(sys.argv[2])
b = button(j); near = nd.binary_dilation(b, iterations=14) & ~b
dark = near & (j.mean(2) < 55)
lab, n = nd.label(dark); sz = nd.sum(dark, lab, range(1, n+1)); k = int(np.argmax(sz))+1; h = lab == k
slit = h & nd.binary_dilation(b, iterations=2); body = h & ~slit
d = np.abs(j-m).max(2)
print(sys.argv[2].split('/')[-1], 'housing body px', int(body.sum()), 'differ', int((d[body] > 0).sum()), 'most', int(d[body].max()), '| slit px', int(slit.sum()), 'differ', int((d[slit] > 0).sum()), 'most', int(d[slit].max()) if slit.any() else 0)
