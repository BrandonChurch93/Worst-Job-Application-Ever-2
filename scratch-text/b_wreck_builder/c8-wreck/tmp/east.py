# east.py ON [OFF] [JOIN]: red px (R>140 and R>1.6B) outside the cap box + 12, whole tile, low strip, east of x 720; bright orange in the low strip; ON against the join in 100.
import sys, os
from PIL import Image
import numpy as np
S='/home/user/workspace/wja-scratch/c8/wreck/s47/'
ON=sys.argv[1]; OFFS=(sys.argv[2].split(',') if len(sys.argv)>2 else ['o1','o2']); JOIN=sys.argv[3] if len(sys.argv)>3 else 'b14'
def L(ds,f):
    for d in ([ds] if isinstance(ds,str) else ds):
        p=S+d+'/f%d.png'%f
        if os.path.exists(p): return np.asarray(Image.open(p).convert('RGB')).astype(int)
    return None
red=lambda p:(p[...,0]>140)&(p[...,0]>1.6*p[...,2])
bright=lambda p:(p[...,0]>215)&(p[...,1]>110)&(p[...,2]<100)  # the rule said on the sheet: R over 215, G over 110, B under 100
for f in [int(x) for x in (sys.argv[4].split(',') if len(sys.argv)>4 else '10250,10310,10370'.split(','))]:
    a,o,j=L(ON,f),L(OFFS,f),L(JOIN,f)
    if a is None: continue
    cap=(572,351,745,405); m=np.ones(a.shape[:2],bool); m[cap[1]-12:cap[3]+13,cap[0]-12:cap[2]+13]=False
    low=np.zeros_like(m); low[440:540,:]=True; east=np.zeros_like(m); east[:,720:]=True
    def row(n,p):
        if p is None: return n+' not drawn'
        r=red(p)&m
        return '%s red whole %d, low strip (y 440 on) %d, east of x 720 %d, east and low %d, bright orange low %d'%(n,r.sum(),(r&low).sum(),(r&east).sum(),(r&east&low).sum(),(bright(p)&m&low).sum())
    print(f); print('  '+row('ON  ',a)); print('  '+row('OFF ',o)); print('  '+row('JOIN',j))
    if j is not None: print('  ON over the join: %.1f in 100'%(100.0*((red(a)&m).sum()-(red(j)&m).sum())/(red(j)&m).sum()))
