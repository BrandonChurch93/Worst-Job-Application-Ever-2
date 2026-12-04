# pair.py ON OFF: the same tree drawn with the heat (ON) and without it (OFF): px that differ in the button's boxes and the words' box; and where they differ at all.
import sys, os
from PIL import Image
import numpy as np
S='/home/user/workspace/wja-scratch/c8/wreck/s47/'
ON,OFF=sys.argv[1],sys.argv[2]
L=lambda d,f: np.asarray(Image.open(S+d+'/f%d.png'%f).convert('RGB')).astype(int)
def cnt(dd,b,grow=0):
    x0,y0,x1,y1=b; m=dd[max(0,y0-grow):y1+1+grow,max(0,x0-grow):x1+1+grow]; return int((m>0).sum()),int((m>8).sum()),int(m.max())
for f in (10106,10250,10310,10370):
    if not (os.path.exists(S+ON+'/f%d.png'%f) and os.path.exists(S+OFF+'/f%d.png'%f)): continue
    a,o=L(ON,f),L(OFF,f); dd=np.abs(a-o).max(axis=2)
    if f==10106: cap=(477,327,665,388); whole=(469,319,673,402); words=None
    else: cap=(572,351,745,405); whole=(566,344,752,418); words=(570,89,750,108)
    ys,xs=np.nonzero(dd>8)
    print(f,'cap+10 (any, over 8, most levels)',cnt(dd,cap,10),'whole button+10',cnt(dd,whole,10),'words',cnt(dd,words) if words else 'not in this frame','| whole tile any',int((dd>0).sum()),'over 8',int((dd>8).sum()),'over 24',int((dd>24).sum()),'| over-8 box x %d-%d y %d-%d'%(xs.min(),xs.max(),ys.min(),ys.max()) if len(xs) else '')
    red=lambda p:(p[...,0]>140)&(p[...,0]>1.6*p[...,2])
    m=np.ones(dd.shape,bool); m[cap[1]-12:cap[3]+13,cap[0]-12:cap[2]+13]=False
    print('   red px whole tile: on',int((red(a)&m).sum()),'off',int((red(o)&m).sum()))
