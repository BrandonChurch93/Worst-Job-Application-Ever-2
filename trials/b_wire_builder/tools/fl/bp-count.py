from PIL import Image
import numpy as np, os
def im(p): return np.asarray(Image.open(p).convert('RGB')).astype(int)
def gold(a):
    b=a[330:400,480:700]; m=(b[:,:,0]>=225)&(b[:,:,1]>=110)&(b[:,:,1]<=200)&(b[:,:,2]<=120); return int(m.sum())
def line(tag,a,b):
    d=np.abs(a-b).max(axis=2); box=d[330:400,480:700]; ys,xs=np.nonzero(box>0)
    bb=(int(xs.min())+480,int(ys.min())+330,int(xs.max())+480,int(ys.max())+330) if len(xs) else None
    print(tag,'button box px differing',int((box>0).sum()),'by 8+',int((box>=8).sum()),'largest',int(box.max()),'box',bb,'| whole picture px differing',int((d>0).sum()),'by 8+',int((d>=8).sum()))
cb=im('/tmp/fl/sub-cb/f010106.png'); t=im('/tmp/fl/sub-tip/f010106.png')
line('OFF 10106 cb4be3a6 against tip:',cb,t)
p='/tmp/fl/bp-Poff/f010106.png'
if os.path.exists(p):
    q=im(p); line('OFF 10106 cb4be3a6 against tip+mends+port:',cb,q); line('OFF 10106 tip against tip+mends+port:',t,q)
    print('OFF 10106 gold px in the button box: cb',gold(cb),'tip',gold(t),'port',gold(q))
for f in (12625,12631,12637):
    a='/tmp/fl/bp-Ton/f%06d.png'%f; b='/tmp/fl/bp-Pon/f%06d.png'%f
    if os.path.exists(a) and os.path.exists(b):
        x=im(a); y=im(b); line('ON played %d tip against tip+mends+port:'%f,x,y); print('ON played %d gold px in the button box: tip'%f,gold(x),'port',gold(y))
    elif os.path.exists(a): print('ON played %d gold px in the button box: tip'%f,gold(im(a)),'(no port side)')
