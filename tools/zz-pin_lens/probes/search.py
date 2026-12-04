import numpy as np, itertools
Y2=37.75
ball=np.array([17.7,Y2+10.5,-2.5]); tip=np.array([10.75,Y2+10.22,-2.7]); piv=np.array([13.47,Y2+8.95,-2.7]); plate=np.array([10.0,49.5,-3.0]); plateL=np.array([9.0,49.5,-3.0])
def proj(eye,at,fov,p):
    f=at-eye; f=f*np.array([1,-1,1]); f/=np.linalg.norm(f)
    r=np.array([f[1],-f[0],0]); r/=np.linalg.norm(r); u=np.cross(r,f)
    d=(p-eye)*np.array([1,-1,1]); z=d@f; t=np.tan(np.radians(fov)/2)
    return 0.5+(d@r)/(2*z*t*16/9), 0.5-(d@u)/(2*z*t), 1/(2*z*t)
best=[]
for ex in np.arange(16.5,19.01,0.25):
  for ey in np.arange(51.5,56.1,0.5):
    for ez in np.arange(1.0,4.1,0.5):
      eye=np.array([ex,ey,ez])
      # clear of front rail (y=51, z>0.15) and post (x<18.5 at y=51)
      tpar=(51-ey)/(ball[1]-ey); zc=ez+(ball[2]-ez)*tpar; xc=ex+(ball[0]-ex)*tpar
      if zc<0.2 or xc>18.45: continue
      for fov in (40,44,48,52):
        for ax in np.arange(11,16.1,0.5):
          for ay in np.arange(46.5,49.6,0.5):
            at=np.array([ax,ay,-2.7])
            b=proj(eye,at,fov,ball); t=proj(eye,at,fov,tip); p=proj(eye,at,fov,plateL); pv=proj(eye,at,fov,piv)
            ok=b[0]<1-0.62*b[2] and 0.12<b[1]<0.85 and p[0]>0.04 and 0.06<p[1]<0.94 and 0.05<t[1]<0.95 and 0<pv[1]<1 and 0<pv[0]<1
            if ok: best.append((b[2],ex,ey,ez,fov,ax,ay,b[:2],t[:2],p[:2]))
best.sort(key=lambda x:-x[0])
for r in best[:8]: print([round(float(v),2) if not isinstance(v,tuple) else tuple(round(float(q),2) for q in v) for v in r])
