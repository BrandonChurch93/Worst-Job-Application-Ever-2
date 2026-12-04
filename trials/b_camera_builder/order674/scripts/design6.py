import math
import numpy as np
he=np.array([(-745,78,0),(-745,78,130),(-815,78,60),(-675,78,60),(-745,148,60),(-745,8,60)],float)
st=np.array([(-21+200*math.cos(a),-12+200*math.sin(a),0) for a in np.linspace(0,2*math.pi,8,endpoint=False)]+[(-21,-12,300)],float)
li=np.array([(280*math.cos(a),-110+280*math.sin(a),z) for a in np.linspace(0,2*math.pi,12,endpoint=False) for z in (0,130)],float)
cy=np.array([(-640,-357,40),(-710,-413,40),(-675,-385,70),(-600,-330,40)],float)
sl=np.array([(-57+dx,-366+dy,z) for dx in (-50,50) for dy in (-50,50) for z in (0,160)],float)
ALL=np.vstack([he,st,li,cy,sl]); n1=len(he); n2=n1+len(st); n3=n2+len(li); n4=n3+len(cy)
best={}
for az in range(-172,-124,4):
  a=math.radians(az); ca,sa=math.cos(a),math.sin(a)
  for el in (-8,-4,0,4,8):
    e=math.radians(el); ce,se=math.cos(e),math.sin(e)
    f=-np.array([ce*ca,ce*sa,se]); up=np.array([-se*ca,-se*sa,ce]); r=np.cross(f,up)
    for fov in (46,50,55,60):
      k=270/math.tan(math.radians(fov)/2)
      for tall in range(400,900,40):
        d=tall/2/math.tan(math.radians(fov)/2)
        for ax in range(-600,-100,40):
          for ay in range(-200,201,40):
            for lift in (40,80,120,160):
                eye=np.array([ax,ay,lift])-f*d
                if abs(eye[0])>940 or abs(eye[1])>520 or eye[2]<60 or eye[2]>220: continue
                v=ALL-eye; z=v@f
                x=480+k*(v@r)/np.maximum(z,1); y=270-k*(v@up)/np.maximum(z,1)
                if z[:n3].min()<=50: continue
                if x[:n1].min()<25 or x[:n1].max()>935 or y[:n1].min()<20 or y[:n1].max()>520: continue
                if x[n1:n3].min()<15 or x[n1:n3].max()>905 or y[n1:n3].min()<15 or y[n1:n3].max()>520: continue
                if x[:n1].max()>x[n1:n3].min()-30: continue
                hh=y[0]-y[1]
                if hh<120 or hh>165: continue
                cz=z[n3:n4]; cx=x[n3:n4]; cyy=y[n3:n4]
                if not all((cz[i]<=1) or cx[i]>1000 or cx[i]<-40 or cyy[i]>585 for i in range(len(cz))): continue
                sx=x[n4:]; sz=z[n4:]
                if sz.min()>1 and not (sx.min()>x[n2:n3].max()+10 or sx.max()<x[n1:n3].min()-10 or sx.min()>970): continue
                if sz.min()<=1: continue
                w=x[n2:n3].max()-x[n2:n3].min()
                key=(az,el)
                if key not in best or w>best[key][0]:
                    best[key]=(w,az,el,fov,tall,ax+960,540-ay,lift,[round(t) for t in eye],round(hh),[round(t) for t in (x[:n1].min(),y[:n1].min(),x[:n1].max(),y[:n1].max())],[round(t) for t in (x[n1:n2].min(),y[n1:n2].min(),x[n1:n2].max(),y[n1:n2].max())],[round(t) for t in (x[n2:n3].min(),y[n2:n3].min(),x[n2:n3].max(),y[n2:n3].max())],[round(sx.min()),round(sx.max())],[ (round(cx[i]),round(cyy[i])) for i in range(len(cz))])
for k2 in sorted(best): print(round(best[k2][0]),best[k2][1:])
