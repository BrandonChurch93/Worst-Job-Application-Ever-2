# usage: smkq.py TAG : quick counts of a smoke try on 10250 against the join, and two cuts for the eye
from PIL import Image
import numpy as np, sys
T=sys.argv[1]; fs=[int(x) for x in sys.argv[2:]] or [10250]
def im(f,t): return np.asarray(Image.open(f'/tmp/p197-{f}-{t}.png').convert('RGB')).astype(int)
def br(x): R,G,B=x[...,0],x[...,1],x[...,2]; return int(((R>200)&(G>80)&(G<190)&(B<110)&(R-B>110))[:,760:].sum())
for f in fs:
    a=im(f,'Jp'); b=im(f,T); L=(b-a).mean(axis=2); la=a.mean(axis=2); d=np.abs(a-b).max(axis=2)
    bed=(la<70)&(d>3); pale=(la>150)&(d>8)
    print(f"{f} {T}: bed (join under 70) px changed over 3: {int(bed.sum())}, mean {L[bed].mean() if bed.any() else 0:+.1f}, most {L[la<70].max():+.0f}, px over 40: {int((L[la<70]>40).sum())}; pale (join over 150) px over 8: {int(pale.sum())}, mean {L[pale].mean() if pale.any() else 0:+.0f}, darkest {L[la>150].min():+.0f}; bright crack px right of x 760: join {br(a)}, draft {br(b)}; button box {int((d[344:419,566:753]>0).sum())}; words box {int((d[76:121,545:781]>0).sum())} (over 3 levels {int((d[76:121,545:781]>3).sum())}); px over 8 by quarter UL {int((d[:270,:480]>8).sum())} UR {int((d[:270,480:]>8).sum())} LL {int((d[270:,:480]>8).sum())} LR {int((d[270:,480:]>8).sum())}")
f=fs[0]; a=im(f,'Jp'); b=im(f,T)
Image.fromarray(np.concatenate([a[100:540,560:960],b[100:540,560:960]],axis=1).astype('uint8')).save('/tmp/v-smk-r.png')
Image.fromarray(np.concatenate([a[0:330,160:560],b[0:330,160:560]],axis=1).astype('uint8')).save('/tmp/v-smk-l.png')
