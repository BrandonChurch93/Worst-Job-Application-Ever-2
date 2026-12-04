import itertools
from fringe3 import *
def words_out(c):
    w=1e9
    for x in (-209,-143,-78,-50):
        px,py=L.proj(L.M(x,244,12),c)
        w=min(w, max(-8-py, -8-px))
    return w
def allg(f,c): return gaps(f,c)+(words_out(c),)
if __name__=='__main__':
    out=[]
    for tilt0,near0,low0 in itertools.product((44,48,52,56),(-0.15,-0.1,-0.05,0),range(24,64,4)):
        k0=key(tilt0,near0,low0,24)
        if min(allg(2800,k0))<0: continue
        for tilt1,near1,sink1 in itertools.product((44,52,60),(0,0.08,0.16),range(50,105,5)):
            k1=key(tilt1,near1,sink1,36)
            w=min(min(allg(f,cam(f,k0,k1))) for f in FR)
            if w>=0: out.append((near0+near1*0.5,near0,tilt0,low0,near1,tilt1,sink1,w))
    out.sort(reverse=True)
    for o in out[:20]: print('near0 %.2f tilt0 %d low0 %d | near1 %.2f tilt1 %d sink1 %d | least slack %.0f px'%o[1:])
    print(len(out))
