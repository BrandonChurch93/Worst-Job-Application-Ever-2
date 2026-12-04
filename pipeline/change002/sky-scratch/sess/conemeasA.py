import sys
from PIL import Image
import numpy as np
from scipy import ndimage
tag=sys.argv[1]; frames=[int(v) for v in sys.argv[2].split(',')]; ways=sys.argv[3].split(',') if len(sys.argv)>3 else ['A']
def load(n): return np.asarray(Image.open(n).convert('RGB')).astype(int)
for f in frames:
    O=load(f'K/{tag}old-f{f}.png'); Z=load(f'K/{tag}off-f{f}.png'); M=load(f'K/{tag}m-f{f}.png')
    r,g,b=M[...,0],M[...,1],M[...,2]
    btn=(g>r+70)&(g>b+70); arr=(r>g+70)&(b>g+70)
    fig=ndimage.binary_dilation(btn|arr,iterations=2)
    print('FRAME',f,'button px',int(btn.sum()),'arrow px',int(arr.sum()))
    for w in ['old']+ways:
        X=load(f'K/{tag}{w}-f{f}.png')
        d=np.abs(X-Z).max(axis=2); dn=np.abs(X-O).max(axis=2)
        ys,xs=np.nonzero(btn); x0,x1=xs.min(),xs.max(); th=[]
        for i in range(3):
            a=x0+(x1-x0+1)*i//3; c=x0+(x1-x0+1)*(i+1)//3
            px=X[:,a:c][btn[:,a:c]]; o=(px[:,0]>150)&(px[:,0]-px[:,2]>90); th.append(tuple(int(v) for v in np.median(px[o],axis=0)))
        dark=arr&(Z.max(axis=2)<90)
        print(f'  {w:4s} vs off: button changed {int((d[btn]>0).sum())} max {int(d[btn].max())} | arrow changed {int((d[arr]>0).sum())}, over 1: {int((d[arr]>1).sum())}, over 15: {int((d[arr]>15).sum())}, max {int(d[arr].max())} | cap thirds {th} | limbs median {tuple(int(v) for v in np.median(X[dark],axis=0))} p95 {tuple(int(v) for v in np.percentile(X[dark],95,axis=0))} | vs as drawn outside cap and figure: changed {int((dn[~fig]>0).sum())}, over 3: {int((dn[~fig]>3).sum())}, max {int(dn[~fig].max())}')
