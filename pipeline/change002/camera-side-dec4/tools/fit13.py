import sys, math, numpy as np
sys.argv=['x','0']
import gap11
from PIL import Image
from scipy.optimize import minimize
G=dict(at=(198,530),tall=100.0); EL=60; AZ=-100; DROP=0.06
R=math.pi/180
def ext(path):
    a=np.asarray(Image.open(path).convert('RGB')).astype(int); m=gap11.him(a); yy,xx=np.nonzero(m); s=1920/a.shape[1]
    return np.array([xx.min()*s,xx.max()*s,yy.min()*s,yy.max()*s])
FR=(8516,8560,8600,8682)
EX={f:ext('sd540/a100_e60-f00%d.png'%f) for f in FR}
def sm(x): return x*x*(3-2*x)
K={f:sm((f-8516)/167) for f in FR}
fx,fy=math.cos((AZ+180)*R),math.sin((AZ+180)*R); rx,ry=fy,-fx
def box(f,S,E,drop=DROP):
    k=K[f]; at=(S[0]+(E[0]-S[0])*k,S[1]+(E[1]-S[1])*k); tall=math.exp(math.log(S[2])+(math.log(E[2])-math.log(S[2]))*k)
    dx=at[0]-G['at'][0]; dyr=-(at[1]-G['at'][1])
    sx=(dx*rx+dyr*ry)*1080/G['tall']; syu=(dx*fx+dyr*fy)*math.sin(EL*R)*1080/G['tall']
    e=EX[f]; c=(960,540+DROP*1080)   # the aim sits DROP of the height above the middle? sign fitted below
    z=G['tall']/tall
    L=960+(e[0]-960-sx)*z; Rr=960+(e[1]-960-sx)*z
    ay=540-DROP*1080*SIGN   # where the aim point is on screen under G
    ay2=540-drop*1080*SIGN
    T=ay2+(e[2]-ay+syu)*z; B=ay2+(e[3]-ay+syu)*z
    return np.array([L,1920-Rr,T,1080-B])
SIGN=-1
if __name__=='__main__':
    for f in FR: print(f,'G extents L R T B',EX[f].round(0),'k %.3f'%K[f])
    M={8516:(185,185,185,185),8560:(185,185,155,185),8600:(185,185,155,185),8682:(185,185,185,185)}
    def cons(v):
        out=[]
        for f in FR: out+=list(box(f,v[0:3],v[3:6])-np.array(M[f]))
        return np.array(out)
    best=None
    for t0 in (95,110):
        r=minimize(lambda v: v[2]+v[5]+0.02*((v[0]-v[3])**2+(v[1]-v[4])**2)**0.5, [198,530,t0,196,522,70], constraints=[{'type':'ineq','fun':cons}], method='SLSQP', options={'maxiter':500})
        print(r.success, r.x.round(1), r.fun)
        if r.success and (best is None or r.fun<best.fun): best=r
    v=best.x
    for f in FR: print(f, box(f,v[0:3],v[3:6]).round(0))
    print("S { on: 'arrow', at: [%.1f, %.1f], lift: 18, az: -100, el: 60, tall: %.1f, fov: 24, drop: 0.06, open: 0.6, ease: [0, 1] }"%tuple(v[0:3]))
    print("E { on: 'arrow', at: [%.1f, %.1f], lift: 18, az: -100, el: 60, tall: %.1f, fov: 24, drop: 0.06, open: 0.6 }"%tuple(v[3:6]))
