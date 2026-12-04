import numpy as np, math, sys
MOUTH=np.array([668-960, 540-800, 0.0])
DRAG=[44,8,318,-24,54,14,26,0]
def sunkv(near,sink,east):
    v=list(DRAG); v[2]*=1-near; v[4]-=sink; v[3]+=east; return v
def raw(v):
    tilt=math.radians(v[0]); az=math.radians(v[1]); d=v[2]
    t=np.array([MOUTH[0]+v[3],MOUTH[1]+v[4],v[5]])
    eye=t+np.array([d*math.sin(tilt)*math.sin(az),-d*math.sin(tilt)*math.cos(az),d*math.cos(tilt)])
    return eye,t,np.array([0.0,1.0,0.0]),v[6]
def cam(f,near=0.16,sink=50,east=36,first=24,low=5):
    x=min(1,max(0,(f-2800)/104)); u=x*x*(3-2*x)
    d0=list(DRAG); d0[3]+=first; d0[4]-=low
    a=raw(d0); b=raw(sunkv(near,sink,east))
    return a[0]+(b[0]-a[0])*u, a[1]+(b[1]-a[1])*u, a[2], a[3]+(b[3]-a[3])*u
def proj(p,c):
    eye,t,up,fov=c
    fwd=t-eye; fwd/=np.linalg.norm(fwd)
    r=np.cross(fwd,up); r/=np.linalg.norm(r); u=np.cross(r,fwd)
    d=np.asarray(p)-eye
    z=d@fwd; k=1/math.tan(math.radians(fov)/2)
    return 960+ (d@r)/z*k*540, 540-(d@u)/z*k*540
def M(x,y,z): return MOUTH+np.array([x,y,z])
if __name__=='__main__':
    for f in (2820,2894):
        c=cam(f)
        print(f,'knob top centre',[round(v/2,1) for v in proj(M(64.67,-25,44.4),c)],'at 960')
