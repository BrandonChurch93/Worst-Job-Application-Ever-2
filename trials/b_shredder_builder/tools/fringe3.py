import numpy as np, math, itertools
import lens16 as L
from fringe import depth
def key(tilt,near,dy,dx):
    v=list(L.DRAG); v[0]=tilt; v[2]*=1-near; v[4]-=dy; v[3]+=dx
    return L.raw(v)
def cam(f,k0,k1):
    x=min(1,max(0,(f-2800)/104)); u=x*x*(3-2*x)
    return k0[0]+(k1[0]-k0[0])*u, k0[1]+(k1[1]-k0[1])*u, k0[2], k0[3]
def gaps(f,c):
    P=lambda x,y,z: L.proj(L.M(x,y,z),c)
    d=depth(f); R=87.7-d
    top=[P(R*math.sin(a)+w, -2.5+R*math.cos(a)*math.cos(p), 25+R*math.cos(a)*math.sin(p)) for p in (0.5,0.71) for a in (-0.56,0,0.3) for w in (-14,14)]
    fr=[P(x,-44-d,3) for x in (-16,16)]
    word=[P(x,y,36) for x in (-26,26) for y in (-27.5,-37.5)]
    he=max(P(86.67,y,z)[0] for y in (-44,40) for z in (0,40)); hw=min(P(-66.67,y,z)[0] for y in (-44,40) for z in (0,40))
    return min(p[1] for p in top)-14, 1080-max(p[1] for p in fr)-48, 1080-max(p[1] for p in word)-20, 1920-he-60, hw-60
FR=(2800,2806,2812,2818,2824,2831,2832,2838,2850,2862,2867,2868,2880,2892,2902)
if __name__=='__main__':
    out=[]
    for tilt0,near0,low0 in itertools.product((44,50,56),(-0.1,-0.05,0,0.05,0.1),range(16,64,4)):
        k0=key(tilt0,near0,low0,24)
        if min(gaps(2800,k0))<0: continue
        for tilt1,near1,sink1 in itertools.product((44,52,60),(0,0.08,0.16),range(50,105,5)):
            k1=key(tilt1,near1,sink1,36)
            w=min(min(gaps(f,cam(f,k0,k1))) for f in FR)
            if w>=0: out.append((near0+near1,near0,tilt0,low0,near1,tilt1,sink1,w))
    out.sort(reverse=True)
    for o in out[:25]: print('near0 %.2f tilt0 %d low0 %d | near1 %.2f tilt1 %d sink1 %d | least slack %.0f px'%o[1:])
    print(len(out),'pairs hold')
