import numpy as np, math
import lens16 as L
from fringe import depth
def camx(d_near,sink,east):
    v=list(L.DRAG); v[2]*=1-d_near; v[4]-=sink; v[3]+=east
    return L.raw(v)
def gaps(f,c,share=1.0):
    P=lambda x,y,z: L.proj(L.M(x,y,z),c)
    d=depth(f); R=87.7-d
    top=[]
    for p in (0.5,0.71):
        for a in np.arange(-0.6,0.61,0.1):
            for w in (-14,0,14):
                top.append(P(R*math.sin(a)+w, -2.5+R*math.cos(a)*math.cos(p), 25+R*math.cos(a)*math.sin(p)))
    fr=[P(x,-44-d*share,3) for x in (-16,16)]
    return min(p[1] for p in top), 1080-max(p[1] for p in fr)
for near in (0.16,0.08,0.0,-0.1):
    print('near',near)
    for f in (2800,2820,2832,2858,2868,2894,2902):
        ok=[]
        for sink in range(-10,121):
            t,b=gaps(f,camx(near,sink,36))
            if t>=14 and b>=48: ok.append(sink)
        best=max(range(-10,121),key=lambda s:min(gaps(f,camx(near,s,36))[0]-14,gaps(f,camx(near,s,36))[1]-48))
        t,b=gaps(f,camx(near,best,36))
        print('  f',f,'depth in',depth(f),'sinks that hold both:',(ok[0],ok[-1]) if ok else None,'| best sink',best,'tip gap %.0f fringe gap %.0f'%(t,b))
