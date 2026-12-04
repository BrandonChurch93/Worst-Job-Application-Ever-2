import sys, math, numpy as np
from PIL import Image
from scipy.optimize import minimize
TE=float(sys.argv[1]); import fit13, him2
def ext(path):
    a=np.asarray(Image.open(path).convert('RGB')); m,_=him2.him2(a); yy,xx=np.nonzero(m); s=1920/a.shape[1]
    return np.array([xx.min()*s,xx.max()*s,yy.min()*s,yy.max()*s])
FR=fit13.FR
for f in FR: fit13.EX[f]=ext('sd540/a100_e60-f00%d.png'%f)
box=fit13.box
S13=[197.2,524.6,98.5]; E13=[199.0,514.6,68.4]
for f in FR: print('13 predicted',f,box(f,S13,E13).round(0))

M={8560:(250,250,150,200),8600:(250,250,150,200),8682:(250,250,150,150)}
def cons(v):
    out=[]
    for f in M: out+=list(box(f,S13,[v[0],v[1],TE])-np.array(M[f]))
    return np.array(out)
def obj(v):
    b=box(8682,S13,[v[0],v[1],TE]); return (b[0]-b[1])**2+(b[2]-b[3])**2
r=minimize(obj,[199,514.6],constraints=[{'type':'ineq','fun':cons}],method='SLSQP')
print(r.success,r.x.round(1))
E=[r.x[0],r.x[1],TE]
for f in FR: print(f,box(f,S13,E).round(0))
print("E { on: 'arrow', at: [%.1f, %.1f], lift: 18, az: -100, el: 60, tall: %.1f, fov: 24, drop: 0.06, open: 0.6 }"%tuple(E))
