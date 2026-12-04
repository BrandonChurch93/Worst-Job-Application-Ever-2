import math, sys
import numpy as np
HE=(-745,78); S=(-21,-12); R=(0,-110)
he=np.array([(HE[0],HE[1],0),(HE[0],HE[1],130),(HE[0]-35,HE[1],65),(HE[0]+35,HE[1],65)],float)
st=np.array([(S[0]+170*math.cos(a),S[1]+170*math.sin(a),0) for a in np.linspace(0,2*math.pi,8,endpoint=False)]+[(S[0],S[1],320)],float)
li=np.array([(R[0]+260*math.cos(a),R[1]+260*math.sin(a),z) for a in np.linspace(0,2*math.pi,12,endpoint=False) for z in (0,130)],float)
ALL=np.vstack([he,st,li]); n1=len(he); n2=n1+len(st)
best={}
for az in (-170,-165,-160,-155,-150,-145,-140,-135,-130,-125):
  a=math.radians(az); ca,sa=math.cos(a),math.sin(a)
  for el in (6,10,14,18):
    e=math.radians(el); ce,se=math.cos(e),math.sin(e)
    f=-np.array([ce*ca,ce*sa,se]); up=np.array([-se*ca,-se*sa,ce]); r=np.cross(f,up)
    for fov in (55,62,70):
      k=270/math.tan(math.radians(fov)/2); hor=270-k*math.tan(e)
      for tall in range(360,1000,40):
        d=tall/2/math.tan(math.radians(fov)/2)
        for ax in range(-640,-60,40):
          for ay in range(-200,161,40):
            for lift in (40,90,140):
                eye=np.array([ax,ay,lift])-f*d
                if abs(eye[0])>930 or abs(eye[1])>515: continue
                v=ALL-eye; z=v@f
                if z.min()<=1: continue
                x=480+k*(v@r)/z; y=270-k*(v@up)/z
                if x[:n1].min()<40 or x[:n1].max()>930 or y[:n1].min()<25 or y[:n1].max()>515: continue
                if x[n1:].min()<15 or x[n1:].max()>890 or y[n1:].min()<15 or y[n1:].max()>520: continue
                if x[:n1].max()>x[n1:].min()-15: continue
                hh=y[0]-y[1]
                if hh<100 or hh>150: continue
                if y[n2-1]>hor-25: continue
                w=x[n2:].max()-x[n2:].min()
                key=(az,el)
                if key not in best or w>best[key][0]:
                    best[key]=(w,az,el,fov,tall,ax+960,540-ay,lift,[round(t) for t in eye],round(hh),round(hor),[round(t) for t in (x[:n1].min(),y[:n1].min(),x[:n1].max(),y[:n1].max())],[round(t) for t in (x[n1:n2].min(),y[n1:n2].min(),x[n1:n2].max(),y[n1:n2].max())],[round(t) for t in (x[n2:].min(),y[n2:].min(),x[n2:].max(),y[n2:].max())],round(x[n2-1]))
for k2 in sorted(best): print(round(best[k2][0]),best[k2][1:])
