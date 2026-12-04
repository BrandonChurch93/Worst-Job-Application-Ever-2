import math, numpy as np, sys
from tolens import tolens
def ring(cx,cy,r,zs,n=16): return np.array([(cx+r*math.cos(a),cy+r*math.sin(a),z) for a in np.linspace(0,2*math.pi,n,endpoint=False) for z in zs],float)
HE=np.array([(-745+dx,78+dy,z) for dx in (-60,60) for dy in (-12,12) for z in (10,118)],float)
HORN=np.array([(-745,78,145)],float)
OB={'he':HE,'horn':HORN,'mach':ring(-10,-60,260,(0,150))+0,'top':ring(-21,-12,120,(320,)),'p0':ring(-775,168,45,(0,135)),'p2':ring(-803,-172,45,(0,60)),'p3':ring(-397,-385,45,(0,135)),'cyl':ring(-675,-385,45,(0,80)),'gun':ring(-878,-447,60,(0,130)),'slab':ring(-56,-366,60,(0,160)),'cannon':ring(-260,210,40,(0,40))}
def view(ex,ey,ez,yaw,pit,fov):
    eye=np.array([ex,ey,ez],float); y=math.radians(yaw); p=math.radians(pit)
    f=np.array([math.cos(p)*math.cos(y),math.cos(p)*math.sin(y),math.sin(p)]); r=np.array([math.sin(y),-math.cos(y),0.0]); up=np.cross(r,f); k=270/math.tan(math.radians(fov)/2)
    out={}
    for n,P in OB.items():
        v=P-eye; z=v@f; x=480+k*(v@r)/z; yy=270-k*(v@up)/z
        out[n]=(round(x.min()),round(yy.min()),round(x.max()),round(yy.max()),round(z.mean()))
    return out
if __name__=='__main__':
    a=[float(v) for v in sys.argv[1:7]]
    for n,b in view(*a).items(): print(f"  {n:7s} cols {b[0]:5d} to {b[2]:5d} rows {b[1]:5d} to {b[3]:5d} range {b[4]}")
    print(tolens(*a))
