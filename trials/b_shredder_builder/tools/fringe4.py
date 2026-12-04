import itertools
from fringe3 import *
out=[]
for tilt0,near0,low0 in itertools.product((56,60,64),(-0.05,-0.02,0,0.03),range(24,60,3)):
    k0=key(tilt0,near0,low0,24)
    if min(gaps(2800,k0))<0: continue
    for tilt1,near1,sink1 in itertools.product((60,64),(0.08,0.16),range(70,110,5)):
        k1=key(tilt1,near1,sink1,36)
        w=min(min(gaps(f,cam(f,k0,k1))) for f in FR)
        if w>=0: out.append((near0+near1,near0,tilt0,low0,near1,tilt1,sink1,w))
out.sort(reverse=True)
for o in out[:16]: print('near0 %.2f tilt0 %d low0 %d | near1 %.2f tilt1 %d sink1 %d | least slack %.0f px'%o[1:])
print(len(out))
