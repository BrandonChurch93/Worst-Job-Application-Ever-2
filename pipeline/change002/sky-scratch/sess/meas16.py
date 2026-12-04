import sys
from PIL import Image
import numpy as np
K='/tmp/sess/K/'
def L(n,f): return np.asarray(Image.open(f'{K}{n}-f{f}.png').convert('RGB')).astype(int)
base,ways,f=sys.argv[1],sys.argv[2].split(','),int(sys.argv[3])
a=L(base,f)
boxes={'machine top':(300,60,550,300),'him':(620,210,780,360),'left gun':(0,200,250,540),'floor mid':(250,380,600,540),'plates right':(780,330,960,540),'far right box':(860,380,960,540),'sky':(0,0,600,60)}
for w in ways:
    b=L(w,f); d=(b-a); m0=np.abs(d).max(axis=2); print(w,f,'px differ',int((m0>0).sum()),'over 20',int((m0>20).sum()))
    for n,(x0,y0,x1,y1) in boxes.items():
        r=d[y0:y1,x0:x1]; m=r.max(axis=2); lit=m[m>8]
        print('  ',n,'mean add',np.round(r.mean(axis=(0,1)),2),'share lit>8: %.3f'%(len(lit)/m.size),'median of lit',int(np.median(lit)) if len(lit) else 0,'p90',int(np.percentile(lit,90)) if len(lit) else 0,'max',int(m.max()))
    hb=b[210:360,620:780]; ha=a[210:360,620:780]
    print('   him 255-flat px',int((ha.min(axis=2)==255).sum()),'->',int((hb.min(axis=2)==255).sum()),'near black (<30)',int((ha.max(axis=2)<30).sum()),'->',int((hb.max(axis=2)<30).sum()))
