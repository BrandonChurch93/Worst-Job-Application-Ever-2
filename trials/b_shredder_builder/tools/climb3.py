import sys, numpy as np
from PIL import Image
from scipy import ndimage as ndi
on,off=sys.argv[1],sys.argv[2]
seed={2832:(760,430),2868:(820,300)}
for f in (2832,2868):
    A=np.asarray(Image.open(f'scratch/keep/{on}/frame-00{f}-hd-draft.png').convert('RGB')).astype(int); O=np.asarray(Image.open(f'scratch/keep/{off}/frame-00{f}-hd-draft.png').convert('RGB')).astype(int)
    d=np.abs(A-O).max(axis=2)
    face=(O.min(axis=2)>175)&(O.max(axis=2)-O.min(axis=2)<40)
    lab,n=ndi.label(face); x,y=seed[f]; k=lab[y,x]
    him=lab==k; ys,xs=np.nonzero(him)
    print(f,'his face px',int(him.sum()),'bbox x',xs.min(),xs.max(),'y',ys.min(),ys.max())
    ch=him&(d>8); cy=np.nonzero(ch)[0]
    h=ys.max()-ys.min()
    print('   changed >8 on his face',int(ch.sum()),'| topmost changed row at',round((ys.max()-cy.min())/h,2),'of his height from his lower end' if len(cy) else '')
    for a,b in ((0,0.33),(0.33,0.5),(0.5,1)):
        band=him&(np.arange(d.shape[0])[:,None]<=ys.max()-a*h)&(np.arange(d.shape[0])[:,None]>ys.max()-b*h)
        print('   band',a,b,'px',int(band.sum()),'changed',int((band&(d>8)).sum()),'mean diff',round(float(d[band].mean()),1))
