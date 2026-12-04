import sys
from PIL import Image
import numpy as np
from scipy import ndimage as ni
def L(f,t): return np.asarray(Image.open(f'/tmp/p197-{f}-{t}.png').convert('RGB')).astype(int)
def parts(A,thr):
    ch=A.max(axis=2)-A.min(axis=2)
    return (A.max(axis=2)<thr)&(ch<10),(A.min(axis=2)>150)&(ch<25)
def limbs(A,thr=48,grow=14):
    b,w=parts(A,thr)
    lab,n=ni.label(w); k=np.bincount(lab.ravel())[1:].argmax()+1; body=lab==k
    near=ni.binary_dilation(body,iterations=grow)
    lb,n=ni.label(b)
    keep=np.unique(lb[near&b]); keep=keep[keep>0]
    return np.isin(lb,keep),body
tw,tn,frames=sys.argv[1],sys.argv[2],[int(x) for x in sys.argv[3].split(',')]
tv=sys.argv[4] if len(sys.argv)>4 else None
prev=[]
for f in frames:
    W=L(f,tw);N=L(f,tn)
    lw,bw=limbs(W);ln,bn=limbs(N)
    m=lw&ln
    if tv:
        try:
            lv,_=limbs(L(f,tv)); m=ln&lv
        except FileNotFoundError: pass
    d=np.abs(W-N).max(axis=2)
    ys,xs=np.where(m)
    print(f,'limbs mask',int(m.sum()),'black in one only',int((lw^ln).sum()),'| inside: >0:',int((d[m]>0).sum()),'>1:',int((d[m]>1).sum()),'>4:',int((d[m]>4).sum()),'>8:',int((d[m]>8).sum()),'most',int(d[m].max()) if m.any() else 0,'box',xs.min(),xs.max(),ys.min(),ys.max())
    v=N.copy().astype(np.uint8); v[m]=(0,255,0); v[(lw^ln)]=(255,0,0); prev.append(Image.fromarray(v).resize((480,270)))
o=Image.new('RGB',(480*min(4,len(prev)),270*((len(prev)+3)//4)))
for i,p in enumerate(prev): o.paste(p,((i%4)*480,(i//4)*270))
o.save('/tmp/p674/look-mask.png')
