import sys
from PIL import Image
import numpy as np
from scipy import ndimage as ni
sys.path.insert(0,'/tmp/p674')
def L(f,t): return np.asarray(Image.open(f'/tmp/p197-{f}-{t}.png').convert('RGB')).astype(int)
def limbs(A,thr=48,grow=14):
    ch=A.max(axis=2)-A.min(axis=2); b=(A.max(axis=2)<thr)&(ch<10); w=(A.min(axis=2)>150)&(ch<25)
    w[:, 230:]=False
    lab,n=ni.label(w)
    if n==0: return np.zeros(b.shape,bool)
    k=np.bincount(lab.ravel())[1:].argmax()+1; body=lab==k
    near=ni.binary_dilation(body,iterations=grow); lb,n=ni.label(b)
    keep=np.unique(lb[near&b]); keep=keep[keep>0]
    return np.isin(lb,keep)|body
SKY=(slice(0,60),slice(0,300)); HIS=(slice(230,540),slice(0,230)); CAP=(slice(343,401),slice(562,738)); HULL=(slice(380,451),slice(560,726))
tw,tn,tc=sys.argv[1:4]; frames=[int(x) for x in sys.argv[4].split(',')]; fig=len(sys.argv)>5
for f in frames:
    w,n=L(f,tw),L(f,tn); d=np.abs(w-n).max(2); t=np.abs(n-L(f,tc)).max(2)
    def q(s): return f"{int((d[s]>0).sum())}/{int((d[s]>12).sum())}/{int(d[s].max())}"
    ys,xs=np.nonzero(d>0)
    s=f"{f}: all {q((slice(None),slice(None)))} box {(int(xs.min()),int(ys.min()),int(xs.max()),int(ys.max())) if len(xs) else '-'} | sky {q(SKY)} | twice {int((t>0).sum())}"
    if fig:
        m=limbs(w)&limbs(n); s+=f" | cap {q(CAP)} | hull {q(HULL)} | his box {q(HIS)} | his figure ({int(m.sum())}) {int((d[m]>0).sum())}"
    print(s)
