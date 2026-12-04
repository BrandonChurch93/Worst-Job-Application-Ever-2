import numpy as np
Y2=37.75
ball=np.array([17.7,Y2+10.5,-2.5]); tip=np.array([10.75,Y2+10.22,-2.7]); piv=np.array([13.47,Y2+8.95,-2.7]); plate=np.array([10.0,49.5,-3.0]); plateL=np.array([8.8,49.5,-3.0]);plateR=np.array([11.2,49.5,-3.0])
F=np.array([1,-1,1])
def basis(f):
    r=np.array([f[1],-f[0],0]); r/=np.linalg.norm(r); return r,np.cross(r,f)
def proj(eye,f,fov,p):
    r,u=basis(f); d=(p-eye)*F; z=d@f; t=np.tan(np.radians(fov)/2)
    return round(0.5+(d@r)/(2*z*t*16/9),2), round(0.5-(d@u)/(2*z*t),2), round(1/(2*z*t),2)
def aim(eye,p,sx,sy,fov):
    t=np.tan(np.radians(fov)/2); tx=(sx-.5)*2*t*16/9; ty=(.5-sy)*2*t
    d=(p-eye)*F; d/=np.linalg.norm(d); f=d.copy()
    for i in range(12):
        r,u=basis(f); k=d@f; f=d-(r*tx+u*ty)*k; f/=np.linalg.norm(f)
    return f
import sys
for eye,fov,sx,sy in [((18.4,52.0,2.0),40,.74,.70),((18.4,51.8,1.6),44,.76,.70),((18.3,52.4,2.2),36,.76,.72),((18.0,52.6,2.4),36,.78,.72),((18.2,52.2,1.4),40,.76,.66)]:
    eye=np.array(eye); f=aim(eye,ball,sx,sy,fov)
    tpar=(51-eye[1])/(ball[1]-eye[1]); print(eye,fov,'clear z at y51',round(eye[2]+(ball[2]-0.5-eye[2])*tpar,2),'ball',proj(eye,f,fov,ball),'tip',proj(eye,f,fov,tip),'piv',proj(eye,f,fov,piv),'plate',proj(eye,f,fov,plateL),proj(eye,f,fov,plateR))
