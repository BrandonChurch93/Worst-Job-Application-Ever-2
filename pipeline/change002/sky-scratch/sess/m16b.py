import numpy as np
from PIL import Image
K='K/'
def L(t,f): return np.asarray(Image.open(f'{K}{t}-f{f}.png').convert('RGB')).astype(int)
fr=[7279]+list(range(9556,9573))
print('Z vs Z0 px differ:', ' '.join(f'{f}:{int((np.abs(L("ynZ",f)-L("ynZ0",f)).max(2)>0).sum())}' for f in fr))
print('Z0 vs head N px differ:', ' '.join(f'{f}:{int((np.abs(L("ynZ0",f)-L("ykN",f)).max(2)>0).sum())}' for f in fr))
for f in (9562,9563,9564,9569,9570):
    a=L('ynZ',f); w=(a.min(2)>=235); w[:, :700]=False
    rows=np.where(w.any(1))[0]
    out=[]
    for r0 in range(0,225,25):
        runs=[int(w[r].sum()) for r in range(r0,r0+25)]
        xs=np.where(w[r0:r0+25].any(0))[0]
        out.append(f'{r0}:({min(runs)},{max(runs)})x{xs.min() if len(xs) else "-"}..{xs.max() if len(xs) else "-"}')
    print(f, 'white run per row by 25-row band (least,most) and x span:', ' '.join(out), 'lowest white row', rows.max() if len(rows) else None)
a=L('ynZ',9562); n=L('ykN',9562); z0=L('ynZ0',9562)
w=(a.min(2)>=235); w[:, :700]=False
print('rows 160..215 white run:', [int(w[r].sum()) for r in range(160,216)])
ys,xs=np.where(w[195:216]); 
print('foot white x', xs.min(), xs.max())
# foot place: lowest white rows centre
r=np.where(w.any(1))[0].max(); cx=int(np.where(w[r])[0].mean()); cy=r
print('foot at', cx, cy)
d=(a-n)
yy,xx=np.mgrid[0:540,0:960]
dist=np.hypot(xx-cx,yy-cy)
lum=d.mean(2)
for lev in (8,20,40):
    m=(lum>=lev)&(dist<120)&(yy>=cy-40)
    if m.any():
        x=np.where(m.any(0))[0]; y=np.where(m.any(1))[0]
        print(f'pool vs head at +{lev}: x {x.min()}..{x.max()} ({x.max()-x.min()+1} wide) y {y.min()}..{y.max()}')
# floor farther than 60 px from foot, below row 230, vs head
m=(dist>60)&(yy>=230)
print('floor/room below row 230 farther than 60 px from foot, after minus head: mean add', np.round(d[m].mean(0),2), 'share over 3 levels', round(float((np.abs(lum[m])>3).mean()),4), 'share over 8', round(float((lum[m]>8).mean()),4),'max',int(lum[m].max()))
m2=(dist>60)&(yy>=205)&(yy<260)&(xx>=560)
print('far ground band y 205..260 x>=560 farther than 60: mean add', np.round(d[m2].mean(0),2), 'max', int(lum[m2].max()))
for t in ('ynZ','ynZ0','ykN'):
    print(t,'frame mean 9562', round(float(L(t,9562).mean()),2), '9563', round(float(L(t,9563).mean()),2),'9569', round(float(L(t,9569).mean()),2))
# plates faces: far right plates box
for nm,(x0,x1,y0,y1) in {'far right plates':(720,960,360,540),'machine top':(290,530,70,250),'him':(600,840,205,385)}.items():
    dd=(a-z0)[y0:y1,x0:x1].mean(2)
    print(nm,'after minus edge-off: mean',round(float(dd.mean()),2),'px over 20:',int((dd>=20).sum()),'over 40:',int((dd>=40).sum()),'max',int(dd.max()))
