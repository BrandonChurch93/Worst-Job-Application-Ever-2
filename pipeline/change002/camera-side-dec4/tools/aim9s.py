import math, numpy as np
R=math.pi/180; az,el,fov=-143,12,46
ce,se,ca,sa=math.cos(el*R),math.sin(el*R),math.cos(az*R),math.sin(az*R)
off=np.array([ce*ca,ce*sa,se]); up=np.array([-se*ca,-se*sa,ce]); fw=-off; side=np.cross(fw,up); t=math.tan(fov*R/2)
def pr(eye,x,y,z):
    q=np.array([x-960,540-y,z])-eye; d=q@fw
    if d<=1: return None
    return (480+(q@side)/(d*t*16/9)*480, 270-(q@up)/(d*t)*270, d)
def box(eye,cx,cy,half,z0,z1):
    ps=[pr(eye,cx+a,cy+b,z) for a in (-half,half) for b in (-half,half) for z in (z0,z1)]
    ps=[p for p in ps if p]
    return (min(p[0] for p in ps),max(p[0] for p in ps),min(p[1] for p in ps),max(p[1] for p in ps))
def seen(eye,cx,cy,half,z0,z1,m=40):
    for a in np.linspace(-half,half,5):
        for b in np.linspace(-half,half,5):
            for z in np.linspace(z0,z1,9):
                p=pr(eye,cx+a,cy+b,z)
                if p and -m<p[0]<960+m and -m<p[1]<540+m: return True
    return False
H=(478,590,78)
res=[]
for ex in range(120,460,20):
  for ey in range(760,1080,20):
    for ez in (180,220,260):
        eye=np.array([ex-960,540-ey,ez]); c=pr(eye,*H)
        if c is None: continue
        hw=33*636/c[2]; hh=62*636/c[2]
        if c[0]-hw<120 or c[0]+hw>840 or c[1]-hh<120 or c[1]+hh>420: continue
        bad=False
        for (px,py,ph) in ((157,712,210),(563,925,210)):
            if seen(eye,px,py,38,0,ph): bad=True
        if bad: continue
        s=box(eye,577,352,30,0,125)
        g=max(c[0]-hw-s[1], s[0]-(c[0]+hw), (c[1]-hh)-s[3], s[2]-(c[1]+hh))
        res.append((round(g),ex,ey,ez,round(c[0]),round(c[1]),round(2*hh*105/124),[round(v) for v in s]))
res.sort(reverse=True)
for r in res[:14]: print(r)
print(len(res))
