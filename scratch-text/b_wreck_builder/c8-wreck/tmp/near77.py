# python3 tmp/near77.py JOIN MINE : round the button at draft (960): red px within 30 film px of the housing's outer edge; px brighter than the face within 150 film px; yellow-white cores within 150 film px
import sys, numpy as np; sys.path.insert(0,'tmp')
from m70 import load, button
from scipy import ndimage as nd
j, m = load(sys.argv[1]), load(sys.argv[2])
b = button(j); dist = nd.distance_transform_edt(~b); e9 = 9.0 * (np.where(b)[1].max() - np.where(b)[1].min() + 1) / 175.0
lum = lambda a: 0.2126*a[...,0] + 0.7152*a[...,1] + 0.0722*a[...,2]
face = float(np.median(lum(m)[nd.binary_erosion(b, iterations=3) & (m.min(2) < 150)]))
out = []
for nm, a in (('join', j), ('mine', m)):
    R, G, B = a[...,0], a[...,1], a[...,2]
    red = (R > 120) & (R > 2.2*G) & (R > 2.2*B)
    core = (R > 220) & (G > 150)
    z30 = (dist > e9) & (dist <= e9 + 30); z150 = (dist > e9) & (dist <= e9 + 150)
    notwhite = a.min(2) < 200  # his white head and the pale floor are not heat
    warm = (R > G + 25)
    out.append(f"{nm}: red within 30 film px {int((red & z30).sum())}; warm px brighter than the face within 150 film px {int((warm & notwhite & z150 & (lum(a) > face)).sum())}; yellow-white cores within 150 film px {int((core & warm & notwhite & z150).sum())}")
print(sys.argv[2].split('/')[-1], 'face light', round(face,1), '|', ' | '.join(out))
