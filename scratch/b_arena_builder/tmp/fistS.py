import numpy as np, sys
from PIL import Image
from scipy import ndimage as ni
S='/tmp/slice-12226/frames/f-%05d.png'
L=lambda p: np.asarray(Image.open(p).convert('RGB')).astype(int)
def meas(p, thrW=200, thrB=60):
    a=L(p); R,G,B=a[...,0],a[...,1],a[...,2]; org=(R>180)&(G>60)&(G<150)&(B<70); reg=np.zeros(a.shape[:2],bool); reg[330:430,540:780]=True
    lab,k=ni.label(org&reg); j=1+int(np.argmax(ni.sum(org&reg,lab,range(1,k+1)))); ys,xs=np.nonzero(lab==j); x0,x1,y0,y1=xs.min(),xs.max(),ys.min(),ys.max()
    white=(a.min(axis=2)>=thrW); white[:y0]=False; white[y1+1:]=False; white[:,:x0]=False; white[:,x1+1:]=False
    lw,kw=ni.label(white); comps=[(np.nonzero(lw==i)[1].min(),i) for i in range(1,kw+1) if (lw==i).sum()>=25]
    if not comps: return dict(cap=(x0,x1,y0,y1),S=None)
    sx,si=min(comps); Sm=lw==si; sy,sxx=np.nonzero(Sm)
    black=(a.max(axis=2)<=thrB); black[:y0-12]=False; black[y1+13:]=False; black[:,:x0-30]=False; black[:,sxx.max()+1:]=False
    lb,kb=ni.label(black); best=None
    for i in range(1,kb+1):
        m=lb==i
        if m.sum()<40: continue
        by,bx=np.nonzero(m)
        if best is None or bx.max()>best[0]: best=(bx.max(),m)
    if best is None: return dict(cap=(x0,x1,y0,y1),S=int(Sm.sum()),fist=None)
    fm=best[1]; gaps=[]
    for y in range(sy.min(),sy.max()+1):
        fx=np.nonzero(fm[y])[0]; wx=np.nonzero(Sm[y])[0]
        if len(fx) and len(wx): gaps.append(int(wx.min()-fx.max()-1))
    d=ni.distance_transform_edt(~fm); near=float(d[Sm].min())
    return dict(cap=(int(x0),int(x1),int(y0),int(y1)),S=int(Sm.sum()),Sx=(int(sxx.min()),int(sxx.max())),fist_px=int(fm.sum()),fist_east=int(best[0]),row_gaps_min=min(gaps) if gaps else None,rows_shared=len(gaps),nearest=round(near-1,1))
if __name__=='__main__':
    for tag,p in [('Thursday %d'%n,S%n) for n in (12886,12888,12890,12892,12894,12896,12898,12900)]+[('tonight a4eee659 12895','/tmp/p197-12895-TIP0.png')]:
        print(tag,meas(p))
