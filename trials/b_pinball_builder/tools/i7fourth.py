import sys; sys.path.insert(0,'/tmp')
from i7num import *
import numpy as np, math
def camS(k,slide):
    c=cam(k)
    if slide:
        u=min(1,max(0,k)/0.12); by=(4+6*u*u*(3-2*u))*max(0,1-k)**0.25
        c['eye']=c['eye']+np.array([by,0,0]); c['target']=c['target']+np.array([by,0,0])
    return c
def ground(c):
    e=np.array(c['eye']); f=np.array(c['target'])-e; t=(10-e[2])/f[2]; return e+f*t
def run(N,slide,start):
    corner=0; mid=0; cf=mf=None; prev=camS(0,slide)
    for j in range(1,N+1):
        c=camS(sm(j/N),slide)
        s=max(np.linalg.norm(proj(c,P)-proj(prev,P)) for P in CARD)
        g=ground(prev); m=np.linalg.norm(proj(c,g)-proj(prev,g))
        if s>corner: corner=s; cf=start+j
        if m>mid: mid=m; mf=start+j
        prev=c
    return corner,cf,mid,mf
for N,sl,st,name in ((72,0,7602,'as now 72'),(51,1,7602,'state 2, 51'),(63,1,7590,'fourth, 63'),(60,1,7593,'60 from 7593')):
    print(name,'corner %.1f on %d, under the middle %.1f on %d'%run(N,sl,st))
r=118/412
for N,st in ((63,7590),(60,7593)):
    k=sm((7599-st)/N); print(N,'he on 7599 is %.1f in 100 smaller than at the start (dish %.0f to %.0f px)'%(100*(1-dish(camS(k,1))/dish(camS(0,1))),dish(camS(0,1)),dish(camS(k,1))))
    for f in (7596,7599,7602): print('   ',f,'dish %.0f px'%dish(camS(sm((f-st)/N),1)))
