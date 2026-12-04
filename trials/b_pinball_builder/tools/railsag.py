import sys; sys.path.insert(0,'/tmp')
import numpy as np, copy
from railreck import W, proj, UP, b
from railaim import cams, cross
C=cams('/tmp/lens-d5.txt')
Fs=[f for f in range(6597,6641) if f in C and str(f) in b]
def cam(f,sag):
    c=copy.deepcopy(C[f]); k=(f-6564)/73.0; c['eye'][2]-=(sag-0.16)*96*np.sin(np.pi*k)**2; return c
print('frames',Fs[0],Fs[-1])
for sag in (-1.2,-0.8,-0.4,0.16,0.5,0.8,1.1,1.4,1.7,2.0,2.3):
    row=[];ys=[]
    for f in Fs:
        q,r,near,inside=cross(cam(f,sag),f); row.append(inside); ys.append(q[1])
    hit=[f for f,n in zip(Fs,row) if n>0]
    c=cam(6611,sag); bw=W(b['6611']['page']); v=c['eye']-bw
    print('sag %5.2f crossing frames %s most %d; on 6611 lens %.1f deg over his level, he at y %.0f; y range %.0f..%.0f'%(sag,(str(hit[0])+'..'+str(hit[-1])+' (%d)'%len(hit)) if hit else 'none',max(row),np.degrees(np.arcsin(v[2]/np.linalg.norm(v))),proj(c,bw,UP)[1],min(ys),max(ys)))
