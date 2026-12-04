from PIL import Image
import numpy as np, sys
def L(p): return np.asarray(Image.open(p).convert('RGB')).astype(float)
def lum(a): return a[...,0]*0.2126+a[...,1]*0.7152+a[...,2]*0.0722
for f,n in [('30.47',6586),('30.48',6587),('30.50',6588)]:
    try: a=L(f'/tmp/j0-f/ab-{f}.png'); b=L(f'/tmp/P2-f/ab-{f}.png')
    except Exception as e: print(n,'missing'); continue
    d=np.abs(b-a).max(axis=2); ys,xs=np.nonzero(d>8)
    print(n,'FINAL whole mean light as it stands %.1f trial %.1f; corner (x 1450 to 1869, y 168 to 591) %.1f, %.1f; px over 8: %d'%(lum(a).mean(),lum(b).mean(),lum(a[168:592,1450:1870]).mean(),lum(b[168:592,1450:1870]).mean(),len(xs)), 'in x %d to %d, y %d to %d'%(xs.min(),xs.max(),ys.min(),ys.max()) if len(xs) else '')
