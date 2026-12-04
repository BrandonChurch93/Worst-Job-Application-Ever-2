import numpy as np
from PIL import Image
def L(t,f): return np.asarray(Image.open(f'K/{t}-f{f}.png').convert('RGB')).astype(int)
yy,xx=np.mgrid[0:540,0:960]
fr=[7279]+list(range(9560,9572))
print('edge on vs off px differ:', ' '.join(f'{f}:{int((np.abs(L("yrJ",f)-L("yrH0",f)).max(2)>0).sum())}' for f in fr))
boxes={'machine top':(290,530,70,250),'him':(600,840,205,385),'left gun':(0,200,200,540),'floor middle':(150,700,400,540),'far right plates':(720,960,360,540),'far ridge right':(780,960,240,330),'sky':(0,600,0,60)}
for f in (9562,9563,9564):
    a=L('yrJ',f); z=L('yrH0',f); d=a-z; lum=d.mean(2)
    print(f,'frame mean with',round(float(a.mean()),2),'without',round(float(z.mean()),2))
    for nm,(x0,x1,y0,y1) in boxes.items():
        b=lum[y0:y1,x0:x1]; lit=b[b>8]
        print(f'   {nm}: mean add {np.round(d[y0:y1,x0:x1].reshape(-1,3).mean(0),2)} share lit over 8: {(b>8).mean():.3f} median of lit {int(np.median(lit)) if lit.size else 0} p90 {int(np.percentile(lit,90)) if lit.size else 0} max {int(b.max())}')
    hb=(slice(205,385),slice(600,840))
    print('   him 255-flat px',int((z[hb].min(2)>=255).sum()),'->',int((a[hb].min(2)>=255).sum()),'near black (<30)',int((z[hb].max(2)<30).sum()),'->',int((a[hb].max(2)<30).sum()))
a=L('yrJ',9562); n=L('ykN',9562)
w=(a.min(2)>=235)&(xx>=700)&(yy<225)
print('9562 stroke white run per row, rows 100..186:', [int(w[r].sum()) for r in range(100,187,6)])
core=w&(yy>=192); ys,xs=np.where(core)
print('9562 foot core white px',len(xs),'x',xs.min(),'..',xs.max(),'y',ys.min(),'..',ys.max())
cx,cy=int(xs.mean()),int(ys.mean())
for f in (9562,9563,9564):
    d=(L('yrJ',f)-L('ykN',f)).mean(2)
    for lev in (6,15):
        m=(d>=lev)&(np.abs(xx-cx)<90)&(yy>=cy-14)&(yy<=cy+14)
        # widest row run through the foot rows
        x=np.where(m.any(0))[0]; y=np.where(m.any(1))[0]
        print(f'   {f} pool, draft minus head at +{lev}: ' + (f'x {x.min()}..{x.max()} ({x.max()-x.min()+1} wide), y {y.min()}..{y.max()} ({y.max()-y.min()+1} high), px {int(m.sum())}' if len(x) else 'none'))
dd=np.abs(L('yrH0',9562)-n).mean(2)
m=(np.hypot(xx-cx,yy-cy)>60)&(yy>=230)
print('9562 draft without edge light vs head, farther than 60 px from the foot, rows 230 down: mean',round(float(dd[m].mean()),2),'share over 3 levels',round(float((dd[m]>3).mean()),4))
for f in (9569,9570):
    a=L('yrJ',f); w=(a.min(2)>=235)&(xx>=700)&(yy<225); rows=np.where(w.any(1))[0]
    g=(a-L('ykN',f)).mean(2); m=(g>=6)&(xx>=700)&(xx<880)&(yy>=100)&(yy<230)
    x=np.where(m.any(0))[0]; y=np.where(m.any(1))[0]
    print(f, 'lowest white stroke row', rows.max(), '| glow, draft minus head at +6: ' + (f'x {x.min()}..{x.max()} y {y.min()}..{y.max()} px {int(m.sum())} max {int(g[m].max())}' if len(x) else 'none'))
