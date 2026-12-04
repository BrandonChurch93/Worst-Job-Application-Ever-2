import numpy as np, glob
from PIL import Image
def L(f): return np.asarray(Image.open(f'/tmp/sess/C88/f{f}.png').convert('RGB')).astype(np.int16)
x0,x1,y0,y1=721,793,382,457
prev=None
rows=[]
for f in range(10437,10702,2):
    a=L(f)
    if prev is not None:
        d=np.abs(a-prev[1]).max(axis=2)>8
        tot=int(d.sum()); ins=int(d[y0:y1+1,x0:x1+1].sum())
        rows.append((prev[0],f,tot,tot-ins,ins))
    prev=(f,a)
for r in rows: print('%d-%d all %d outside %d inside %d'%r)
