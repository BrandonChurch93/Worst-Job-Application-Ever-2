import json, math, numpy as np
D=json.load(open('/tmp/k1/a23.json')); ROWS={r['own']:r for r in D['rows']}; PIL=D['pillars']
R=math.pi/180
def south(az):
    a=((az+180)%360+360)%360-180; return -a if a>0 else a
def pose(target, az, el, tall, fov):
    d=tall/(2*math.tan(fov*R/2)); az=south(az)
    off=np.array([math.cos(el*R)*math.cos(az*R), math.cos(el*R)*math.sin(az*R), math.sin(el*R)])
    return np.array(target,float)+off*d, np.array(target,float), fov
def seen(ps, p):
    eye,tg,fov=ps; f=tg-eye; f/=np.linalg.norm(f); side=np.cross(f,[0,0,1]); side/=np.linalg.norm(side); top=np.cross(side,f)
    q=np.array(p,float)-eye; deep=q@f
    if deep<=1: return None
    t=math.tan(fov*R/2)
    return (480+(q@side)/(deep*t*16/9)*480, 270-(q@top)/(deep*t)*270, deep)
def pose_of(row): return np.array(row['eye']),np.array(row['target']),row['fov']
