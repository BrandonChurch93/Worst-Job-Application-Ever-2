import sys, math, numpy as np
sys.argv=['x','0']
import gap11
from proj9 import pose, proj, room
from PIL import Image
def ext(path):
    a=np.asarray(Image.open(path).convert('RGB')).astype(int); m=gap11.him(a); yy,xx=np.nonzero(m); s=1920/a.shape[1]
    i=[xx.argmin(),xx.argmax(),yy.argmin(),yy.argmax()]
    return [(xx[j]*s,yy[j]*s) for j in i]
def px(P,p):
    q=proj(P,p); return (960+q[0]*960, 540-q[1]*540)
def unproj(P,sx,sy,z):
    # ground point at height z seen at (sx,sy): solve by Newton on page coords
    x,y=195.0,495.0
    for _ in range(60):
        f=px(P,room(x,y,z)); fx=px(P,room(x+1,y,z)); fy=px(P,room(x,y+1,z))
        J=np.array([[fx[0]-f[0],fy[0]-f[0]],[fx[1]-f[1],fy[1]-f[1]]]); d=np.linalg.solve(J,np.array([sx-f[0],sy-f[1]]))
        x+=d[0]; y+=d[1]
    return (x,y,z)
def pts(path,lens,zs=(4,4,12,0)):
    P=pose(room(lens[0],lens[1],18),lens[2],lens[3],lens[4],24,0.06)
    return [unproj(P,e[0],e[1],z) for e,z in zip(ext(path),zs)]
def pred(points,lens,fov=24):
    P=pose(room(lens[0],lens[1],18),lens[2],lens[3],lens[4],fov,0.06)
    q=[px(P,room(*p)) for p in points]
    polys=gap11.pillar(P,1920,1080); xs=[x for qq in polys for (x,y) in qq if -100<y<1180]
    return (round(q[0][0]),round(q[1][0]),round(q[2][1]),round(q[3][1])),(round(max(xs)) if xs else None)
