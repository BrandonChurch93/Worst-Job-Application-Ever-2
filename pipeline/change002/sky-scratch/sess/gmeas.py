import sys
from PIL import Image
import numpy as np
from scipy import ndimage
tag=sys.argv[1]; f=int(sys.argv[2]); ways=sys.argv[3].split(',')
def load(n): return np.asarray(Image.open(n).convert('RGB')).astype(int)
Z=load(f'K/{tag}off-f{f}.png'); M=load(f'K/{tag}m-f{f}.png'); r,g,b=M[...,0],M[...,1],M[...,2]
btn=(g>r+70)&(g>b+70); arr=(r>g+70)&(b>g+70); m2=ndimage.binary_erosion(arr,iterations=2)
fig=ndimage.binary_dilation(btn|arr,iterations=3)
lumZ=Z.mean(axis=2)
if tag=='n': wb=(955,1465,300,362); boxes={'stones':(520,740,280,580),'page':(600,740,300,360)}
else: wb=(1120,1560,170,235); boxes={'veins':(1080,1180,790,835),'crust':(940,1020,760,835)}
wbox=np.zeros(Z.shape[:2],bool); wbox[wb[2]:wb[3],wb[0]:wb[1]]=True; wbox&=~fig
pm=np.median(lumZ[wbox]); ink=wbox&(lumZ<pm*0.45); page=wbox&(lumZ>pm*0.97)
med=lambda X,m: tuple(int(v) for v in np.median(X[m],axis=0))
print('FRAME',f,tag,'button px',int(btn.sum()),'figure px',int(arr.sum()),'shrunk 2',int(m2.sum()),'ink px',int(ink.sum()))
for w in ['off']+ways:
    X=load(f'K/{tag}{w}-f{f}.png'); d=np.abs(X-Z).max(axis=2); L=X.mean(axis=2)
    s=f' {w:4s} button changed {int((d[btn]>0).sum())} | figure shrunk 2: changed {int((d[m2]>0).sum())}, over 1: {int((d[m2]>1).sum())}, max {int(d[m2].max())}; as painted over 1: {int((d[arr]>1).sum())}, max {int(d[arr].max())} | ink {med(X,ink)} page {med(X,page)}'
    for n,(x0,x1,y0,y1) in boxes.items():
        bm=np.zeros(Z.shape[:2],bool); bm[y0:y1,x0:x1]=True; bm&=~fig
        l=L[bm]; dark=bm&(L<90)
        s+=f' | {n}: median {med(X,bm)} spread {l.std():.1f} range p99-p1 {np.percentile(l,99)-np.percentile(l,1):.0f} p98-p2 {np.percentile(l,98)-np.percentile(l,2):.0f} dark px {int(dark.sum())}'+(f' dark median {med(X,dark)}' if dark.any() else '')
    print(s)
