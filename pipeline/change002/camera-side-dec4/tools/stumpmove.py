import math, numpy as np, aim9t as a, aim9v as v
from PIL import Image, ImageDraw
from scipy import ndimage
from stumpgap import mask, P
fov,tall,k,A,lift=50,395,0.9,(1100,300),5
a.t=math.tan(fov*a.R/2); d=tall/2/a.t
def eye(x,y,h):
    hip=np.array([x-12-960,540-y,max(0,h-35)]); an=np.array([A[0]-960,540-A[1],0])
    tg=an+k*(hip-an); tg[2]=lift+k*hip[2]; tg=tg+a.up*tall*0.08; return tg+a.off*d
def proj(e,pts):
    uu,vv,_,_=a.P(e,np.array(pts,float)); return np.stack([uu,vv],1)
# stump corners: 4 at the top (z 125) and 4 at the floor, half 30 as the reckoner; fit from the by-eye outline instead
C=[[577+sx*hw-960,540-(352+sy*hw),z] for hw in (28,) for sx in (-1,1) for sy in (-1,1) for z in (0,125)]
for o in (9063,9064,9065):
    x,y,h=a.T[o]; e0=eye(x,y,h); s0=proj(e0,C); h0=proj(e0,[[x-960,540-y,h]])[0]
    poly=np.array(P[o+566],float)
    print(o,'reckoned stump box x %.0f..%.0f y %.0f..%.0f ; by eye x %.0f..%.0f y %.0f..%.0f ; his mid reckoned %.0f,%.0f'%(s0[:,0].min(),s0[:,0].max(),s0[:,1].min(),s0[:,1].max(),poly[:,0].min(),poly[:,0].max(),poly[:,1].min(),poly[:,1].max(),h0[0],h0[1]))
    m=mask('sd1009',o+566)
    for nm,dx,dy in (('as drawn',0,0),('50 east',50,0),('50 south',0,50),('35 east 35 south',35,35),('30 east',30,0),('30 south',0,30)):
        e1=eye(x+dx,y+dy,h); s1=proj(e1,C); h1=proj(e1,[[x+dx-960,540-(y+dy),h]])[0]
        # affine map of the stump outline from the move of its 8 corners
        X=np.c_[s0,np.ones(8)]; M,_,_,_=np.linalg.lstsq(X,s1,rcond=None)
        p1=np.c_[poly,np.ones(len(poly))]@M
        sh=h1-h0
        p1=p1-sh   # keep his mask where it is, move the stump by the difference
        s=Image.new('L',(960,540),0); ImageDraw.Draw(s).polygon([tuple(q) for q in p1],fill=255); s=np.asarray(s)>0
        dt=ndimage.distance_transform_edt(~s); ys,xs=np.where(m)
        print('   %-18s gap %5.1f px  overlap %d  stump moves %.0f px left of him'%(nm,dt[ys,xs].min(),int((m&s).sum()),-(np.mean(p1[:,0])-np.mean(poly[:,0]))))
def gap(o,dx,dy,m):
    x,y,h=a.T[o]; e0=eye(x,y,h); s0=proj(e0,C); h0=proj(e0,[[x-960,540-y,h]])[0]; poly=np.array(P[o+566],float)
    e1=eye(x+dx,y+dy,h); s1=proj(e1,C); h1=proj(e1,[[x+dx-960,540-(y+dy),h]])[0]
    X=np.c_[s0,np.ones(8)]; M,_,_,_=np.linalg.lstsq(X,s1,rcond=None); p1=np.c_[poly,np.ones(len(poly))]@M-(h1-h0)
    s=Image.new('L',(960,540),0); ImageDraw.Draw(s).polygon([tuple(q) for q in p1],fill=255); s=np.asarray(s)>0
    dt=ndimage.distance_transform_edt(~s); ys,xs=np.where(m); return dt[ys,xs].min()
ms={o:mask('sd1009',o+566) for o in (9063,9064,9065)}
print('least of the three frames')
for dx,dy in ((70,0),(90,0),(110,0),(0,70),(0,90),(0,110),(50,50),(60,60),(70,70),(80,40),(40,80)):
    g=[gap(o,dx,dy,ms[o]) for o in ms]; print(dx,'east',dy,'south',[round(q) for q in g])
