import sys, math, numpy as np
from PIL import Image
from scipy.optimize import minimize
import fit13, him2
def ext(path):
    a=np.asarray(Image.open(path).convert('RGB')); m,_=him2.him2(a); yy,xx=np.nonzero(m); s=1920/a.shape[1]
    return np.array([xx.min()*s,xx.max()*s,yy.min()*s,yy.max()*s])
FR=fit13.FR
for f in FR: fit13.EX[f]=ext('sd540/a100_e60-f00%d.png'%f)
box=fit13.box
for ST in (98.5,104,110):
    M={8516:(250,200,170,170),8560:(250,250,135,200),8600:(250,250,135,200),8682:(200,200,140,140)}
    def cons(v):
        out=[]
        for f in M: out+=list(box(f,[v[0],v[1],ST],[v[2],v[3],v[4]])-np.array(M[f]))
        return np.array(out)
    best=None
    for t0 in (70,60):
        r=minimize(lambda v: v[4],[197.2,524.6,199,514.6,t0],constraints=[{'type':'ineq','fun':cons}],method='SLSQP',options={'maxiter':800})
        if r.success and (best is None or r.fun<best.fun): best=r
    if best is None: print(ST,'none'); continue
    v=best.x; print('S tall',ST,'->',v.round(1))
    for f in FR:
        b=box(f,[v[0],v[1],ST],v[2:5]); print('  ',f,b.round(0),'wide %d high %d'%(1920-b[0]-b[1],1080-b[2]-b[3]))
