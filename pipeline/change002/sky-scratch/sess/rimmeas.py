import sys
from PIL import Image
import numpy as np
def L(p):
    a=np.asarray(Image.open(p).convert('RGB')).astype(float); return 0.2126*a[...,0]+0.7152*a[...,1]+0.0722*a[...,2]
def win(l,box,w,h,fn):
    x0,y0,x1,y1=box; s=l[y0:y1,x0:x1]; c=np.pad(s.cumsum(0).cumsum(1),((1,0),(1,0)))
    m=(c[h:,w:]-c[:-h,w:]-c[h:,:-w]+c[:-h,:-w])/(w*h); i=np.unravel_index(fn(m),m.shape); return m[i],x0+i[1],y0+i[0]
for f,rim,fl in ((8780,(660,100,1250,260),(0,0,460,330)),(8820,(700,120,1500,300),(100,0,620,330)),(8862,(820,0,1900,340),(620,20,780,440)),(8869,(250,0,1300,330),None)):
    for t in sys.argv[1:]:
        if t=='old': t='x3' if f<8830 else 'x2'
        l=L(f'K/{t}-f{f}.png'); x0,y0,x1,y1=rim
        print(f,t,'sky box',rim,'brightest 160x100 %.1f at %d,%d'%win(l,rim,160,100,np.argmax),'| brightest 60x30 %.1f at %d,%d'%win(l,rim,60,30,np.argmax),'| darkest 120x70 %.1f'%win(l,rim,120,70,np.argmin)[0],'| px under 60: %d'%(l[y0:y1,x0:x1]<60).sum(), ('| flame box '+str(fl)+' mean %.1f'%l[fl[1]:fl[3],fl[0]:fl[2]].mean()+', its brightest 160x100 %.1f'%win(l,fl,160,100,np.argmax)[0]) if fl else '')
