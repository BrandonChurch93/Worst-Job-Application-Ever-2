import sys,numpy as np; sys.path.insert(0,'/tmp'); import occ, occ2, coil13 as t
from multiprocessing import Pool
D0,D1=occ.D14
def batv(p0,p1,sl,lo=6596,hi=6630):
    t.SLACK=sl; o=t.frames(p0,p1,0); out=[]
    for q in o:
        f=q['f']
        if not lo<=f<=hi: continue
        C=q['C']; hw=occ.c.world(list(t.heroP(f))); b0=occ.px(C,hw); past=occ.px(C,occ.c.world(list(t.heroP(f-5)))); td=past-b0; td/=np.hypot(*td)
        a=occ.px(C,occ.PIV); b=occ.px(C,occ.TIP); s=q['s']
        # nearest point of the bat to the ball's middle, and to the flame (0.5 to 1.5 balls out along the tail)
        best=(9,0,0); fl=9
        for u in np.linspace(0,1,41):
            p=a+(b-a)*u; v=(p-b0)/s; dist=np.hypot(*v)
            if dist<best[0]: best=(dist,np.degrees(np.arccos(np.clip(v@td/max(dist,1e-9),-1,1))),u)
            for w in np.linspace(0.5,1.5,11): fl=min(fl,np.hypot(*(v-w*td)))
        bang=np.degrees(np.arctan2(b[1]-a[1],b[0]-a[0])); tang=np.degrees(np.arctan2(td[1],td[0])); dang=abs(((bang-tang)+90)%180-90)
        inpic=any(0<=p[0]<=960 and 0<=p[1]<=540 for p in (a,b))
        out.append((f,best[0],best[1],fl,dang,inpic))
    return out
def fault(v): return [f for f,dist,off,fl,dang,inp in v if inp and fl<0.6 and dang<30]
def behind(v): return [f for f,dist,off,fl,dang,inp in v if inp and dist<0.5]
if __name__=='__main__':
    v=batv(D0,D1,0.7)
    for r in v: print('%d bat nearest %.2f balls from his middle, %d deg off the tail; nearest to the flame %.2f; bat to tail %d deg'%r[:5])
    print('in line',fault(v),'behind',behind(v))
