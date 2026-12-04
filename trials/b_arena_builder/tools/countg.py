from PIL import Image
import numpy as np
def L(f,t): return np.asarray(Image.open(f'/tmp/p197-{f}-{t}.png').convert('RGB')).astype(int)
for f in (12229,12300,12338,12350,12360,12370,12380,12390,12404):
    d=np.abs(L(f,'G1')-L(f,'G0')).max(2); t=np.abs(L(f,'G0')-L(f,'G2')).max(2); ys,xs=np.nonzero(d>0)
    print(f"{f}: mend against v9 {int((d>0).sum())} px (over 4 levels {int((d>4).sum())}, over 12 {int((d>12).sum())}, most {int(d.max())}) box {(int(xs.min()),int(ys.min()),int(xs.max()),int(ys.max())) if len(xs) else '-'} | sky box {int((d[0:60,0:300]>0).sum())} | v9 twice {int((t>0).sum())}")
