import json, math, numpy as np, him
R=him.rows('cam27.jsonl')
WIND,BITE=2419,2491
sec=lambda f:(f-1140)/60
def glide(t):
    u=min(1,max(0,t)); return u*u*u*(u*(u*6-15)+10)
PRE=R[2491]
def camAt(f,trail,widen,soft):
    r=R[f]; o=r['own']; t=sec(f)
    k=glide((t-sec(WIND))/(sec(BITE)-sec(WIND)))
    near=lambda p,q:[a+(b-a)*k for a,b in zip(p,q)]
    def hump(p):
        at,_,bend=p
        x=(t-sec(at))/(sec(BITE)-sec(at))
        return 0 if x<=0 or x>=1 else math.sin(math.pi*x**bend)**soft
    north=trail[1]*hump(trail); back=1+widen[1]*hump(widen)
    tg=near(o['target'],PRE['target']); tg[1]+=north
    e0=near(o['eye'],PRE['eye']); e0[1]+=north
    eye=[tg[j]+(e0[j]-tg[j])*back for j in range(3)]
    return dict(eye=eye,target=tg,up=near(o['up'],PRE['up']),fov=o['fov']+(PRE['fov']-o['fov'])*k)
if __name__=='__main__':
    T=[2436,64,0.85]; Wd=[2446,0.65,1.2]
    err=0
    for f in range(2420,2491):
        c=camAt(f,T,Wd,1.5); r=R[f]
        err=max(err,max(abs(a-b) for a,b in zip(c['eye']+c['target'],r['eye']+r['target'])))
    print('replica max err',err)
