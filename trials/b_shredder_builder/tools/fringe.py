import numpy as np, math, sys
import lens16 as L
depth_ev=[(2800,12),(2806,14),(2812,16),(2818,18),(2824,20),(2832,28),(2838,29),(2844,30),(2850,31),(2856,32),(2862,33),(2868,44),(2874,44.75),(2880,45.5),(2886,46.25),(2892,47)]
def depth(f):
    d=0
    for a,v in depth_ev:
        if f>=a-1: d=v
    return d
def gaps(f,near,sink,east=36,first=24,low=5):
    c=L.cam(f,near,sink,east,first,low)
    P=lambda x,y,z: L.proj(L.M(x,y,z),c)
    d=depth(f); R=87.7-d
    top=[]
    for p in (0.5,0.71):
        for a in np.arange(-0.6,0.61,0.1):
            for w in (-14,0,14):
                top.append(P(R*math.sin(a)+w, -2.5+R*math.cos(a)*math.cos(p), 25+R*math.cos(a)*math.sin(p)))
    tipgap=min(p[1] for p in top)
    fr=[P(x,-44-d,3) for x in (-16,16)]
    endgap=1080-max(p[1] for p in fr)
    word=[P(x,y,36) for x in (-26,26) for y in (-27.5,-37.5)]
    he=[P(86.67,y,z)[0] for y in (-44,40) for z in (0,40)]; hw=[P(-66.67,y,z)[0] for y in (-44,40) for z in (0,40)]
    return tipgap,endgap,1920-max(he),min(hw)
if __name__=='__main__':
    for near in (0.16,0.12,0.08,0.04,0.0):
        for sink in (50,60,68,76,84):
            worst=[1e9,1e9,1e9,1e9]; at=[0,0,0,0]
            for f in range(2800,2903):
                g=gaps(f,near,sink)
                for i in range(4):
                    if g[i]<worst[i]: worst[i]=g[i]; at[i]=f
            print('near %.2f sink %d: tip least %6.1f (f %d)  fringe end to bottom least %6.1f (f %d)  page east %5.1f  west %5.1f  [px at 1920]'%(near,sink,worst[0],at[0],worst[1],at[1],worst[2],worst[3]))
