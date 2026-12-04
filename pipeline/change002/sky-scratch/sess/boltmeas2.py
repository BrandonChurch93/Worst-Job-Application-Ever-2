from PIL import Image
import numpy as np
from scipy import ndimage
print('frame | arrow px | button px | arrow box | button box | on arrow: px>0, px>3, px>12 | on button: px>0, px>3 | bolt core px | nearest bolt px to arrow | bolt px within 60 | ring px>3, >12 | any px>3 nearest to arrow, to button')
def box(m):
    ys,xs=np.nonzero(m)
    return (int(xs.min()),int(ys.min()),int(xs.max()),int(ys.max())) if len(xs) else None
for f in (9558,9560,9565):
    P=np.asarray(Image.open(f'K/kp-f{f}.png').convert('RGB')).astype(int)
    N=np.asarray(Image.open(f'K/k9-f{f}.png').convert('RGB')).astype(int)
    M=np.asarray(Image.open(f'K/km-f{f}.png').convert('RGB')).astype(int)
    dm=np.abs(M-P).max(2)>8
    green=(M[:,:,1]>M[:,:,0]+30)&(M[:,:,1]>M[:,:,2]+30)
    pink=(M[:,:,0]>M[:,:,1]+30)&(M[:,:,2]>M[:,:,1]+30)&(np.abs(M[:,:,0]-M[:,:,2])<40)
    button=dm&green; arrow=dm&pink
    d=np.abs(N-P).max(2)
    up=(N-P).max(2)
    bolt=(up>40)&(N.min(2)>235)
    da=ndimage.distance_transform_edt(~arrow) if arrow.any() else None
    db=ndimage.distance_transform_edt(~button) if button.any() else None
    near=f'{da[bolt].min():.0f}' if (da is not None and bolt.any()) else 'n/a'
    within=int((bolt&(da<=60)).sum()) if da is not None else 0
    ring=(da<=60)&~arrow if da is not None else np.zeros_like(arrow)
    ch=d>3
    na=f'{da[ch].min():.0f}' if da is not None and ch.any() else 'n/a'
    nb=f'{db[ch].min():.0f}' if db is not None and ch.any() else 'n/a'
    print(f,'|',int(arrow.sum()),'|',int(button.sum()),'|',box(arrow),'|',box(button),'|',int((d[arrow]>0).sum()),int((d[arrow]>3).sum()),int((d[arrow]>12).sum()),'|',int((d[button]>0).sum()),int((d[button]>3).sum()),'|',int(bolt.sum()),'|',near,'|',within,'|',int((d[ring]>3).sum()),int((d[ring]>12).sum()),'|',na,nb)
    if (d[arrow]>0).any():
        ys,xs=np.nonzero(arrow&(d>0)); print('  arrow px that differ:',[(int(x),int(y),int(d[y,x])) for x,y in zip(xs,ys)][:12], 'max', int(d[arrow].max()))
    if (d[button]>0).any():
        ys,xs=np.nonzero(button&(d>0)); print('  button px that differ: count',len(xs),'max',int(d[button].max()), 'box', box(button&(d>0)))
