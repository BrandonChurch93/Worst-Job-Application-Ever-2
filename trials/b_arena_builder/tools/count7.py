from PIL import Image
import numpy as np
def L(f,t): return np.asarray(Image.open(f'/tmp/p197-{f}-{t}.png').convert('RGB')).astype(int)
SKY=(slice(0,60),slice(0,300)); HIS=(slice(230,540),slice(0,230)); WORD=(slice(300,420),slice(560,800))
for f in (11668,11670,11672,11674,11676,11680,11687,11690,11704):
    w,n,c=L(f,'WB'),L(f,'NB'),L(f,'NC'); d=np.abs(w-n).max(2); t=np.abs(n-c).max(2)
    ys,xs=np.nonzero(d>0)
    hot=(d>8)&(w.sum(2)/3>170); col=hot.sum(0)
    hy,hx=np.nonzero(hot)
    print(f"{f}: differing {int((d>0).sum())} (over 8 levels {int((d>8).sum())}) box {(int(xs.min()),int(ys.min()),int(xs.max()),int(ys.max())) if len(xs) else '-'} | his box {int((d[HIS]>0).sum())} | the word's box {int((d[WORD]>0).sum())} | above row 425 {int((d[:425]>0).sum())} | sky box {int((d[SKY]>0).sum())} | without drawn twice {int((t>0).sum())} | lit pixels {int(hot.sum())} box {(int(hx.min()),int(hy.min()),int(hx.max()),int(hy.max())) if len(hx) else '-'} rows lit in a column: most {int(col.max())}, middle {float(np.median(col[col>0])) if hot.any() else 0}")
