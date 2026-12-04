import sys, numpy as np
from PIL import Image
from scipy import ndimage as ndi
L=lambda n,f: np.asarray(Image.open(f'keep/{n}/frame-00{f}-hd-draft.png').convert('RGB')).astype(int)
f=int(sys.argv[2]) if len(sys.argv)>2 else 2868
o=L('m9off',f)
face=(o.min(2)>175)&(o.max(2)-o.min(2)<40)
lab,_=ndi.label(face); seed={2832:(800,400),2868:(830,330)}[f]; him=lab==lab[seed[1],seed[0]]
word={2832:(700,520,1120,620),2868:(640,470,1100,580)}[f]
n=sys.argv[1]
a=L(n,f); d=np.abs(a-o).max(2)
w=(a[...,0]-a[...,2]).astype(float); pk=w-ndi.median_filter(w,15)
spot=ndi.binary_erosion(him,iterations=6)&(pk>20)
ys,xs=np.nonzero(spot)
x0,y0,x1,y1=word
print(n,f,'on him >8',int((him&(d>8)).sum()),'>4',int((him&(d>4)).sum()),'mean rise on him',np.round((a-o)[him].mean(0),1),'points on his face:',int(spot.sum()),(int(xs.mean()),int(ys.mean())) if len(xs) else '', 'word crop >2', int((d[y0:y1,x0:x1]>2).sum()), 'cover top strip >4', int((d[y0-40:y0,x0:x1]>4).sum()))
