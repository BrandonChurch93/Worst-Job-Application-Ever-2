import math, numpy as np, sys
def ring(cx,cy,r,zs,n=16):
    return [(cx+r*math.cos(a),cy+r*math.sin(a),z) for a in np.linspace(0,2*math.pi,n,endpoint=False) for z in zs]
HE=np.array(ring(-745,78,60,(10,145),8),float)
def ell(cx,cy,a,b,zs,n=20):
    return [(cx+a*math.cos(t),cy+b*math.sin(t),z) for t in np.linspace(0,2*math.pi,n,endpoint=False) for z in zs]
ST=np.array(ell(-100,-100,200,240,(0,))+ring(-21,-12,120,(270,),8),float)
LI=np.array(ell(60,-80,380,280,(0,))+ell(60,-80,300,200,(170,)),float)
OB={'p0':np.array(ring(-790,180,45,(0,130),8),float),'p3':np.array(ring(-397,-385,45,(0,130),8),float),'cyl':np.array(ring(-675,-385,45,(0,80),8),float),'slab':np.array(ring(-56,-366,60,(0,160),8),float),'gun':np.array(ring(-878,-447,60,(0,130),8),float),'p2':np.array(ring(-803,-172,45,(0,60),8),float)}
def proj(P,eye,f,r,up,k):
    v=P-eye; z=v@f
    return 480+k*(v@r)/np.maximum(z,1e-6), 270-k*(v@up)/np.maximum(z,1e-6), z
def box(x,y): return (x.min(),y.min(),x.max(),y.max())
def hit(a,b): return not (a[2]<b[0] or b[2]<a[0] or a[3]<b[1] or b[3]<a[1])
def look(eye,yaw,pit,fov):
    y=math.radians(yaw); p=math.radians(pit)
    f=np.array([math.cos(p)*math.cos(y),math.cos(p)*math.sin(y),math.sin(p)]); r=np.array([math.sin(y),-math.cos(y),0.0]); up=np.cross(r,f)
    k=270/math.tan(math.radians(fov)/2)
    return f,r,up,k
def judge(ex,ey,ez,yaw,pit,fov,verbose=False):
    eye=np.array([ex,ey,ez],float); f,r,up,k=look(eye,yaw,pit,fov)
    out={}
    for n,P in (('he',HE),('st',ST),('li',LI)):
        x,y,z=proj(P,eye,f,r,up,k)
        if z.min()<100: return None
        out[n]=box(x,y)
    he,st,li=out['he'],out['st'],out['li']
    if he[0]<15 or he[3]>525 or he[1]<10: return None
    if min(st[0],li[0])<he[2]+10: return None
    if max(st[2],li[2])>935 or min(st[1],li[1])<15 or max(st[3],li[3])>525: return None
    ob={}
    for n,P in OB.items():
        x,y,z=proj(P,eye,f,r,up,k)
        if z.max()<=1: continue
        if z.min()<=1: return None
        b=box(x,y)
        if b[2]<0 or b[0]>960 or b[1]>540: continue
        if n=='p0' and not hit(b,he) and not hit(b,st) and not hit(b,li): ob[n]=[round(t) for t in b]; continue
        if n in ('p2',) and b[1]>470: continue
        return None
    hor=270+k*math.tan(math.radians(pit))
    D=np.linalg.norm(np.array([-21,-12,0])-eye)
    return dict(ws=st[2]-st[0],wl=li[2]-li[0],hh=he[3]-he[1],he=[round(t) for t in he],st=[round(t) for t in st],li=[round(t) for t in li],hor=round(hor),ob=ob,down=round(math.degrees(math.atan2(ez,D)),1))
if __name__=='__main__':
    if len(sys.argv)>1:
        a=[float(v) for v in sys.argv[1:7]]; print(judge(*a)); sys.exit()
    res=[]
    for ex in range(-950,-300,30):
     for ey in range(-530,-60,30):
      for ez in (100,140,180,220):
       for yaw in range(6,76,3):
        for pit in (-6,-3,0,3,6):
         for fov in (28,32,36,40,44,48,52,56,60):
          q=judge(ex,ey,ez,yaw,pit,fov)
          if q and 75<=q['hh']<=150 and q['ws']>=330: res.append((q['wl'],ex,ey,ez,yaw,pit,fov,q))
    res.sort(key=lambda t:-t[0]); print(len(res))
    seen=set()
    for q in res:
        kk=(q[1]//90,q[2]//90,q[4]//9)
        if kk in seen: continue
        seen.add(kk); print(round(q[0]),q[1:7],{a:b for a,b in q[7].items() if a!='wl'})
        if len(seen)>14: break
