import sys, numpy as np
from PIL import Image
on,off=sys.argv[1],sys.argv[2]
box={2832:(620,300,1010,700),2868:None}
for f in (2832,2868):
    A=np.asarray(Image.open(f'scratch/keep/{on}/frame-00{f}-hd-draft.png').convert('RGB')).astype(int); O=np.asarray(Image.open(f'scratch/keep/{off}/frame-00{f}-hd-draft.png').convert('RGB')).astype(int)
    d=np.abs(A-O).max(axis=2)
    ys,xs=np.nonzero(d>8); print(f,'all changed',len(ys),'bbox x',xs.min(),xs.max(),'y',ys.min(),ys.max())
    neutral=(O.max(axis=2)-O.min(axis=2)<18)&(O.min(axis=2)>150)
    m=np.zeros(d.shape,bool); m[ys.min()-200:ys.max(), xs.min():xs.max()]=True
    him=neutral&m
    ch=(d>8)&him
    hy=np.nonzero(him)[0]; cy=np.nonzero(ch)[0]
    print('   neutral bright px in bbox',int(him.sum()),'rows',hy.min(),hy.max(),'| changed on them',int(ch.sum()),'rows',(cy.min(),cy.max()) if len(cy) else None)
    warm=(A[...,0]-A[...,2])-(O[...,0]-O[...,2])
    print('   mean warm shift on changed',round(float(warm[ch].mean()),1) if ch.any() else None)
