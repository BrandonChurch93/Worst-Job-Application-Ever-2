import numpy as np, math, itertools
import lens16 as L
depth_ev=[(2800,12),(2806,14),(2812,16),(2818,18),(2824,20),(2832,28),(2838,29),(2844,30),(2850,31),(2856,32),(2862,33),(2868,44),(2874,44.75),(2880,45.5),(2886,46.25),(2892,47)]
def depth(f):
    d=0
    for a,v in depth_ev:
        if f>=a-1: d=v
    return d
BLOCK=42.67
res={}
def upd(k,v,f,fn):
    if k not in res or fn(v,res[k][0])==v: res[k]=(v,f)
for near in (0.16,):
  for f in range(2800,2905):
    c=L.cam(f,near)
    P=lambda x,y,z: L.proj(L.M(x,y,z),c)
    word=[P(x,y,36) for x in (-26,26) for y in (-27.5,-37.5)]
    plate=[P(x,y,36) for x in (-BLOCK,BLOCK) for y in (-21,-44)]
    for name,pts in (('word',word),('plate',plate)):
        xs=[p[0] for p in pts]; ys=[p[1] for p in pts]
        upd(name+' least gap to frame edge',min(min(xs),1920-max(xs),min(ys),1080-max(ys)),f,min)
    hw=[P(-66.67,y,z)[0] for y in (-44,40) for z in (0,40)]
    he=[P(86.67,y,z)[0] for y in (-44,40) for z in (0,40)]
    upd('page west of the housing, least',min(hw),f,min)
    upd('page east of the housing, least',1920-max(he),f,min)
    bw=[]; be=[]
    for y in np.arange(-160,78,2):
        for x,l in ((-74.67,bw),(94.67,be)):
            p=P(x,y,2)
            if 0<=p[1]<=1080: l.append(p[0])
    upd('page west of the base plate, least (rows in frame)',min(bw),f,min)
    upd('page east of the base plate, least (rows in frame)',1920-max(be),f,min)
    d=depth(f); R=87.7-d
    pts=[]
    for p in (0.5,0.71):
        for a in np.arange(-0.7,0.71,0.1):
            for w in (-14,0,14):
                pts.append(P(R*math.sin(a)+w, -2.5+R*math.cos(a)*math.cos(p), 25+R*math.cos(a)*math.sin(p)))
    for hx in (-BLOCK-32,-BLOCK-20-12, BLOCK+6+16, 70):
        for hy in (-24,26):
            for hz in (30,56): pts.append(P(hx,hy,hz))
    xs=[p[0] for p in pts]; ys=[p[1] for p in pts]
    upd('him (tip swept, hands reach) least gap to frame edge',min(min(xs),1920-max(xs),min(ys),1080-max(ys)),f,min)
for k,(v,f) in res.items(): print('%-58s %7.1f px at 1920, on frame %d'%(k,v,f))
