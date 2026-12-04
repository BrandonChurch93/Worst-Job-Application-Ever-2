import sys, numpy as np
from PIL import Image
from scipy import ndimage as ndi
on,off=sys.argv[1],sys.argv[2]
seed={2832:(800,400),2868:(830,330)}
word={2832:(700,520,1120,620),2868:(640,470,1100,580)}
for f in (2832,2868):
    A=np.asarray(Image.open(f'keep/{on}/frame-00{f}-hd-draft.png').convert('RGB')).astype(int); O=np.asarray(Image.open(f'keep/{off}/frame-00{f}-hd-draft.png').convert('RGB')).astype(int)
    d=np.abs(A-O).max(axis=2)
    face=(O.min(axis=2)>175)&(O.max(axis=2)-O.min(axis=2)<40)
    lab,n=ndi.label(face); x,y=seed[f]; him=lab==lab[y,x]; ys,xs=np.nonzero(him); h=ys.max()-ys.min()
    rows=np.arange(d.shape[0])[:,None]
    out=[f,'on him >8:',int((him&(d>8)).sum()),'>4:',int((him&(d>4)).sum()),'all >8',int((d>8).sum())]
    for a,b in ((0,0.33),(0.33,0.5),(0.5,1)):
        band=him&(rows<=ys.max()-a*h)&(rows>ys.max()-b*h); out.append(round(float(d[band].mean()),1))
    x0,y0,x1,y1=word[f]; out+=['word crop >2:',int((d[y0:y1,x0:x1]>2).sum())]
    print(*out)
