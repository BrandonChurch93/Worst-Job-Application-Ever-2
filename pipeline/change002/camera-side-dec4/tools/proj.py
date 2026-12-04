import math, numpy as np
def pose(at_page, lift, az, el, tall, fov):
    at=np.array([at_page[0]-960, 540-at_page[1], lift],float)
    a=math.radians(az); e=math.radians(el); d=tall/2/math.tan(math.radians(fov)/2)
    ce,se,ca,sa=math.cos(e),math.sin(e),math.cos(a),math.sin(a)
    up=np.array([-se*ca,-se*sa,ce]); eye=at+np.array([ce*ca*d,ce*sa*d,se*d])
    return eye,at,up,fov
def proj(P,p):
    eye,at,up,fov=P; f=at-eye; f/=np.linalg.norm(f); r=np.cross(f,up); r/=np.linalg.norm(r); u=np.cross(r,f)
    dd=np.array(p,float)-eye; z=dd@f; k=270/math.tan(math.radians(fov)/2)
    return (480+k*(dd@r)/z, 270-k*(dd@u)/z)
def room(x,y,z=0): return (x-960,540-y,z)
