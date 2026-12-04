import json,sys,math
MID=10;Y1=26.5
FZ=None
def cam(u=0, eye=(0.4,9.4,0.9), at=(-0.2,5.8,-0.6), near=0.09):
    e=[MID+eye[0],Y1+eye[1],eye[2]]; a=[MID+at[0],Y1+at[1],at[2]]
    k=near*u; e=[e[i]+(a[i]-e[i])*k for i in range(3)]
    return e,a
def project(p,e,a,fov=40):
    # world: x right, y down the table (page), z up. forward
    f=[a[i]-e[i] for i in range(3)]; n=math.sqrt(sum(v*v for v in f)); f=[v/n for v in f]
    # y axis flips in toWorld (540 - y): handedness: right = f x up with y flipped
    fw=[f[0],-f[1],f[2]]; up=[0,0,1]
    r=[fw[1]*up[2]-fw[2]*up[1], fw[2]*up[0]-fw[0]*up[2], fw[0]*up[1]-fw[1]*up[0]]; rn=math.sqrt(sum(v*v for v in r)); r=[v/rn for v in r]
    u=[r[1]*fw[2]-r[2]*fw[1], r[2]*fw[0]-r[0]*fw[2], r[0]*fw[1]-r[1]*fw[0]]
    d=[p[0]-e[0],-(p[1]-e[1]),p[2]-e[2]]
    z=sum(d[i]*fw[i] for i in range(3)); x=sum(d[i]*r[i] for i in range(3)); y=sum(d[i]*u[i] for i in range(3))
    if z<=0.05: return None
    s=540/math.tan(math.radians(fov/2))
    return 960+x/z*s, 540-y/z*s, s/z  # px per ball
