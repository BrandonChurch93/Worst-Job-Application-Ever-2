import math, sys, numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage
from proj9 import pose, proj, room
Z0=float(sys.argv[1]) if len(sys.argv)>1 and sys.argv[1].replace('.','').isdigit() else 0.0
def L(lift,az,el,tall,fov,drop,at=None): return dict(lift=lift,az=az,el=el,tall=tall,fov=fov,drop=drop,at=at)
ROWS=[('hit2',8261,8317,L(10,-60,55,260,38,0),L(10,-60,55,230,38,0),None),
('slam-ring',8239,8261,L(38,160,2,110,46,0,(175,501)),L(38,160,2,107,46,0,(175,501)),None),
('lies',8317,8357,L(10,-104,40,170,42,0.04),L(10.42,-94.658,39.37,167.78,42.315,0.04),(0,0.201)),
('lies-near',8357,8516,L(10.42,-94.658,39.37,167.78,42.315,0.04),L(14,-15,34,150,45,0.04),(0.201,1)),
('turn',8683,8707,L(20,-120,44,200,46,0.08),L(40,-140,32,260,46,0.08),None),
('beaten',8516,8683,L(18,-167,30.5,105,24,0.06,(192,516)),L(18,-179.6,21.4,68,24,0.06,(172.5,506)),None)]
def sm(x): return x*x*(3-2*x)
def lens(f):
    for n,a,b,la,lb,e in ROWS:
        if a<=f<b:
            k=(f-a)/(b-a); k=k if e is None else (sm(e[0]+(e[1]-e[0])*k)-sm(e[0]))/(sm(e[1])-sm(e[0])); m={q:la[q]+(lb[q]-la[q])*k for q in ('lift','az','el','fov','drop')}
            m['tall']=math.exp(math.log(la['tall'])+(math.log(lb['tall'])-math.log(la['tall']))*k)
            at=(195,495) if la['at'] is None else tuple(la['at'][i]+(lb['at'][i]-la['at'][i])*k for i in (0,1))
            z=(Z0 if la['at'] is None else 0)+m['lift']
            return n,pose(room(at[0],at[1],z),m['az'],m['el'],m['tall'],m['fov'],la['drop'])
    return None,None
def pts(P,W,H,pp):
    out=[]
    for p in pp:
        q=proj(P,p)
        if q is None: return None
        out.append((W/2+q[0]*W/2,H/2-q[1]*H/2))
    return out
def pillar(P,W,H):
    polys=[]
    pl=[room(147,410,h) for h in (0,)]
    for h in (0,6): 
        q=pts(P,W,H,[room(147,410,h),room(223,410,h),room(223,334,h),room(147,334,h)])
        if q: polys.append(q)
    for (x0,y0,x1,y1) in ((157,400,213,400),(213,400,213,344),(157,400,157,344),(157,344,213,344)):
        q=pts(P,W,H,[room(x0,y0,0),room(x1,y1,0),room(x1,y1,260),room(x0,y0,260)])
        if q: polys.append(q)
    return polys
def him(a):
    W=a.shape[1]; s=W/1920
    white=(a.min(axis=2)>170)&((a.max(axis=2)-a.min(axis=2))<60)
    lab,n=ndimage.label(white); 
    if n==0: return None
    sizes=ndimage.sum(white,lab,range(1,n+1)); k=int(np.argmax(sizes))+1; core=lab==k
    # grow: pixels near the core that are not floor coloured (dark rim, burnt tip)
    r=int(220*s); yy,xx=np.nonzero(core); near=np.zeros_like(core); near[max(0,yy.min()-r):yy.max()+r,max(0,xx.min()-r):xx.max()+r]=True
    lum=a.sum(axis=2)/3; warm=a[:,:,0]-a[:,:,2]
    ring=ndimage.binary_dilation(core,iterations=int(60*s))&~ndimage.binary_dilation(core,iterations=int(30*s))
    fl=np.median(a[ring],axis=0); dist=np.sqrt(((a-fl)**2).sum(axis=2))
    notfloor=((dist>22)&(warm>-4))|(lum<58)
    cand=(core|(notfloor&near)); lab2,n2=ndimage.label(ndimage.binary_closing(cand,iterations=max(1,int(3*s))))
    ids=np.unique(lab2[core]); ids=ids[ids>0]
    return np.isin(lab2,ids)
def gap(path,f,overlay=None):
    im=Image.open(path).convert('RGB'); a=np.asarray(im).astype(int); H,W=a.shape[:2]
    n,P=lens(f); polys=pillar(P,W,H)
    pm=Image.new('L',(W,H),0); d=ImageDraw.Draw(pm)
    for q in polys: d.polygon(q,fill=255)
    pmask=np.asarray(pm)>0; m=him(a)
    vis=pmask.any()
    res=None
    if vis and m is not None:
        dist=ndimage.distance_transform_edt(~pmask); hm=m&~pmask
        ov=(m&pmask).sum()
        yy,xx=np.nonzero(hm); i=int(np.argmin(dist[yy,xx])); res=(dist[yy[i],xx[i]]*1920/W, (xx[i],yy[i]), int(ov))
    if overlay:
        o=im.copy(); d=ImageDraw.Draw(o)
        for q in polys: d.polygon(q,outline=(0,255,0))
        if m is not None:
            e=m&~ndimage.binary_erosion(m); yy,xx=np.nonzero(e)
            for x,y in zip(xx,yy): o.putpixel((int(x),int(y)),(255,0,255))
        if res: d.ellipse([res[1][0]-4,res[1][1]-4,res[1][0]+4,res[1][1]+4],outline=(255,255,0))
        o.save(overlay)
    return n,vis,res
if __name__=='__main__':
    for arg in sys.argv[2:]:
        dn,f=arg.split(':'); f=int(f); n,vis,res=gap(f'{dn}/f{f:06d}.png',f,f'/tmp/k1/ov12/az-15-{dn}-{f}.png')
        print(f,n,'pillar in frame' if vis else 'no pillar', None if res is None else f'gap {res[0]:.0f} px at 1920, his nearest point {res[1]}, overlap px {res[2]}')
