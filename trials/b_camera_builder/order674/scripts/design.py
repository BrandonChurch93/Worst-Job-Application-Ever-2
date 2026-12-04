import math, itertools, sys
import numpy as np
def pose(at, az, el, tall, fov):
    a=math.radians(az); e=math.radians(el); d=tall/2/math.tan(math.radians(fov)/2)
    ce,se,ca,sa=math.cos(e),math.sin(e),math.cos(a),math.sin(a)
    eye=np.array([at[0]+ce*ca*d, at[1]+ce*sa*d, at[2]+se*d]); up=np.array([-se*ca,-se*sa,ce]); return eye,np.array(at,float),up,fov
def proj(P, p):
    eye,t,up,fov=P; f=t-eye; f/=np.linalg.norm(f); r=np.cross(f,up); r/=np.linalg.norm(r); u=np.cross(r,f)
    v=np.array(p,float)-eye; z=v@f
    if z<=1: return None
    k=270/math.tan(math.radians(fov)/2)
    return (480+k*(v@r)/z, 270-k*(v@u)/z, z)
HE=(-745,78); S=(-131,-4); R=(0,-110)
def pts_he(): return [(HE[0],HE[1],0),(HE[0],HE[1],130),(HE[0]-35,HE[1],65),(HE[0]+35,HE[1],65)]
def pts_stand(): return [(S[0]+dx,S[1]+dy,0) for dx,dy in [(-170,0),(170,0),(0,-170),(0,170)]]+[(S[0],S[1],320)]
def pts_lie(): return [(R[0]+260*math.cos(a),R[1]+260*math.sin(a),z) for a in np.linspace(0,2*math.pi,12,endpoint=False) for z in (0,130)]
def box(P,pts):
    q=[proj(P,p) for p in pts]
    if any(x is None for x in q): return None
    xs=[x[0] for x in q]; ys=[x[1] for x in q]; return min(xs),min(ys),max(xs),max(ys)
if __name__=='__main__':
    if sys.argv[1]=='check':
        P=pose((-240,-20,0),-100,60,900,40)
        for n,pt in [('he',pts_he()),('stand',pts_stand()),('lie',pts_lie())]: print(n,[round(v) for v in box(P,pt)])
        sys.exit()
    res=[]
    for az in range(-150,-104,5):
      for el in (14,18,22,26,30):
        for fov in (46,55,62):
          for tall in range(480,1000,40):
            for ax in range(-560,-100,40):
              for ay in range(-160,121,40):
                for lift in (40,90):
                    P=pose((ax,ay,lift),az,el,tall,fov)
                    h=box(P,pts_he()); s=box(P,pts_stand()); l=box(P,pts_lie())
                    if not h or not s or not l: continue
                    if h[0]<30 or h[2]>930 or h[1]<25 or h[3]>515: continue
                    if s[0]<20 or s[2]>940 or s[1]<20 or s[3]>525: continue
                    if l[0]<15 or l[2]>945 or l[1]<15 or l[3]>525: continue
                    ft=proj(P,(HE[0],HE[1],0)); hd=proj(P,(HE[0],HE[1],130)); hh=ft[1]-hd[1]
                    if h[2]>min(s[0],l[0])-20: continue
                    res.append((hh,az,el,fov,tall,ax+960,540-ay,lift,[round(v) for v in h],[round(v) for v in s],[round(v) for v in l]))
    res.sort(reverse=True); print(len(res))
    seen=set()
    for r in res:
        k=(r[1],r[2],r[3])
        if k in seen: continue
        seen.add(k); print(round(r[0]),r[1:])
        if len(seen)>24: break
