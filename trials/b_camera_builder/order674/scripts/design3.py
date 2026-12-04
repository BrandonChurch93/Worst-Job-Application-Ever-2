import math, sys
import numpy as np
HE=(-745,78); S=(-131,-4); R=(0,-110)
he=np.array([(HE[0],HE[1],0),(HE[0],HE[1],130),(HE[0]-35,HE[1],65),(HE[0]+35,HE[1],65)],float)
st=np.array([(S[0]+dx,S[1]+dy,0) for dx,dy in [(-170,0),(170,0),(0,-170),(0,170)]]+[(S[0],S[1],320)],float)
li=np.array([(R[0]+260*math.cos(a),R[1]+260*math.sin(a),z) for a in np.linspace(0,2*math.pi,12,endpoint=False) for z in (0,130)],float)
ALL=np.vstack([he,st,li]); n1=len(he); n2=n1+len(st)
res=[]
for az in (-140,-135,-130,-125,-120):
  a=math.radians(az); ca,sa=math.cos(a),math.sin(a)
  for el in (16,20,24):
    e=math.radians(el); ce,se=math.cos(e),math.sin(e)
    f=-np.array([ce*ca,ce*sa,se]); up=np.array([-se*ca,-se*sa,ce]); r=np.cross(f,up)
    for fov in (46,55,62):
      k=270/math.tan(math.radians(fov)/2)
      for tall in range(480,1000,40):
        d=tall/2/math.tan(math.radians(fov)/2)
        for ax in range(-560,-100,40):
          for ay in range(-160,121,40):
            for lift in (40,90):
                eye=np.array([ax,ay,lift])-f*d
                v=ALL-eye; z=v@f
                if z.min()<=1: continue
                x=480+k*(v@r)/z; y=270-k*(v@up)/z
                if x[:n1].min()<45 or x[:n1].max()>930 or y[:n1].min()<25 or y[:n1].max()>515: continue
                if x[n1:].min()<15 or x[n1:].max()>895 or y[n1:].min()<15 or y[n1:].max()>525: continue
                if x[:n1].max()>x[n1:].min()-20: continue
                hh=y[0]-y[1]
                res.append((hh,az,el,fov,tall,ax+960,540-ay,lift,[round(t) for t in (x[:n1].min(),y[:n1].min(),x[:n1].max(),y[:n1].max())],[round(t) for t in (x[n1:n2].min(),y[n1:n2].min(),x[n1:n2].max(),y[n1:n2].max())],[round(t) for t in (x[n2:].min(),y[n2:].min(),x[n2:].max(),y[n2:].max())]))
res.sort(reverse=True); print(len(res))
seen=set()
for q in res:
    kk=(q[1],q[2],q[3])
    if kk in seen: continue
    seen.add(kk); print(round(q[0]),q[1:])
    if len(seen)>20: break
