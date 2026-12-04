from PIL import Image
import numpy as np
def L(f,t): return np.asarray(Image.open(f'/tmp/p197-{f}-{t}.png').convert('RGB')).astype(int)
for f in (12350,12370,12390,12404,12420,12500,12700,12894):
    d=np.abs(L(f,'HW')-L(f,'HN')).max(2); t=np.abs(L(f,'HN')-L(f,'HM')).max(2); ys,xs=np.nonzero(d>0)
    print(f"{f}: with against without {int((d>0).sum())} px (over 4 levels {int((d>4).sum())}, over 12 {int((d>12).sum())}, most {int(d.max())}) box {(int(xs.min()),int(ys.min()),int(xs.max()),int(ys.max())) if len(xs) else '-'} | sky box {int((d[0:60,0:300]>0).sum())} | without twice {int((t>0).sum())}")
