import math, numpy as np
HE=np.array([(-745,78,0),(-745,78,150),(-815,78,70),(-675,78,70),(-745,148,70),(-745,8,70)],float)
ang=np.linspace(0,2*math.pi,16,endpoint=False)
ST=np.array([(-9+255*math.cos(a),-25+255*math.sin(a),0) for a in ang]+[(-9,-25,300)],float)
SD=np.array([(-21+255*math.cos(a),-12+255*math.sin(a),0) for a in ang]+[(-21,-12,300)],float)
LI=np.array([(255*math.cos(a),-110+255*math.sin(a),z) for a in ang for z in (0,130)],float)
CY=np.array([(-640,-357,40),(-710,-413,40),(-675,-385,75),(-600,-330,40),(-620,-345,75)],float)
SL=np.array([(-57+dx,-366+dy,zz) for dx in (-50,50) for dy in (-50,50) for zz in (0,160)],float)
ALL=np.vstack([HE,ST,SD,LI]); n1=len(HE); n2=n1+len(ST); n3=n2+len(SD)
res=[]
for ex in range(-960,-560,40):
 for ey in range(-560,-40,40):
  for ez in (100,140,180,220):
   eye=np.array([ex,ey,ez],float); v=ALL-eye; vc=CY-eye; vs=SL-eye
   for yaw in range(4,60,3):
    y=math.radians(yaw)
    for pit in (-12,-9,-6,-3,0,3):
     p=math.radians(pit)
     f=np.array([math.cos(p)*math.cos(y),math.cos(p)*math.sin(y),math.sin(p)]); r=np.array([math.sin(y),-math.cos(y),0.0]); up=np.cross(r,f)
     z=v@f
     if z.min()<120: continue
     X=(v@r)/z; Y=(v@up)/z
     for fov in (26,30,34,38,42,46,50,55,60):
      k=270/math.tan(math.radians(fov)/2)
      x=480+k*X; yy=270-k*Y
      if x[:n1].min()<14 or yy[:n1].max()>528 or yy[:n1].min()<20 or x[:n1].max()>940: continue
      if x[n1:].min()<14 or x[n1:].max()>945 or yy[n1:].min()<14 or yy[n1:].max()>528: continue
      hh=yy[0]-yy[1]
      if hh<118 or hh>215: continue
      ws=x[n1:n2].max()-x[n1:n2].min()
      if ws<330: continue
      hb=(x[:n1].min(),yy[:n1].min(),x[:n1].max(),yy[:n1].max())
      ok=True
      for a,b in ((n1,n2),(n2,n3),(n3,len(ALL))):
        bb=(x[a:b].min(),yy[a:b].min(),x[a:b].max(),yy[a:b].max())
        if not (hb[2]<bb[0] or hb[1]>bb[3] or hb[3]<bb[1]): ok=False
      if not ok: continue
      zc=vc@f; xc=480+k*(vc@r)/np.maximum(zc,1); yc=270-k*(vc@up)/np.maximum(zc,1)
      if not all((zc[i]<=1) or xc[i]>990 or xc[i]<-30 or yc[i]>575 for i in range(len(zc))): continue
      zs=vs@f
      if zs.min()<=1: continue
      xs=480+k*(vs@r)/zs
      if not (xs.min()>x[n1:].max()+5 or xs.max()<x[n1:].min()-5): continue
      hor=270+k*math.tan(p)
      res.append((ws,ex,ey,ez,yaw,pit,fov,round(hh),round(hor),[round(t) for t in hb],[round(t) for t in (x[n1:n2].min(),yy[n1:n2].min(),x[n1:n2].max(),yy[n1:n2].max())],[round(t) for t in (x[n3:].min(),yy[n3:].min(),x[n3:].max(),yy[n3:].max())]))
res.sort(reverse=True); print(len(res))
seen=set()
for q in res:
    kk=(q[1]//80,q[2]//80,q[4]//6)
    if kk in seen: continue
    seen.add(kk); print(round(q[0]),q[1:])
    if len(seen)>18: break
