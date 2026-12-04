import sys; sys.path.insert(0,'/tmp/sess')
from o675lib import *
import numpy as np
ph=[(13357,13456,203.7),(13461,13502,114.9),(13506,13567,109.8),(13571,13642,135.6),(13647,13718,172.4)]
H=32
res={}
tot=None
for k,(a,b,w) in enumerate(ph):
    W=int(np.ceil(w)); nf=None
    fs=[f for f in range(a,b+1) if f%2==0]
    for f in fs:
        s=(boxsum(words(f),W,H)>0)
        # index by centre x: top-left x -> centre = x+W/2 ; re-grid onto centre index (integer centre)
        full=np.ones((540-H+1,960),bool)
        off=W//2
        full[:,off:off+s.shape[1]]=s
        nf=full.astype(np.int16) if nf is None else nf+full
    res[k]=(nf,len(fs)); tot=nf.copy() if tot is None else tot+nf
np.save('o675b/candb_tot.npy',tot); 
for k in res: np.save(f'o675b/candb_{k}.npy',res[k][0])
N=sum(v[1] for v in res.values()); print('even frames',N)
ok=np.zeros_like(tot,bool); ok[6:360,110:850]=True
t=np.where(ok,tot,9999)
print('least frames with page things under, any y above the button height:',t.min())
seen=[]
order=np.argsort(t,axis=None)
for i in order[:200000]:
    y,x=np.unravel_index(i,t.shape)
    if all(abs(x-a)>60 or abs(y-b)>30 for a,b in seen):
        seen.append((x,y)); print('centre x',x,'top y',y,'frames',t[y,x],'per phrase',[int(res[k][0][y,x]) for k in res],'of',[res[k][1] for k in res])
    if len(seen)>=14: break
print('old row centre 480 y 100:',tot[100,480],[int(res[k][0][100,480]) for k in res])
