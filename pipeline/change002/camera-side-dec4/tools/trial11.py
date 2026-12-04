import math, sys
from proj9 import pose, proj, room
HIM=[room(156,480,0),room(154,478,30),room(239,510,0),room(239,510,12),room(214,478,10),room(203,526,0),room(203,526,10),room(195,495,14)]
PILp=[room(x,y,h) for (x,y) in ((147,410),(223,410),(223,334),(147,334)) for h in (0,6)]+[room(x,y,h) for (x,y) in ((157,400),(213,400),(213,344),(157,344)) for h in (0,40,80,120,180,260)]
def px(P,p):
    q=proj(P,p); return None if q is None else (960+q[0]*960, 540-q[1]*540)
def mix(S,E,k):
    m={q:S[q]+(E[q]-S[q])*k for q in ('lift','az','el','fov','ax','ay')}
    m['tall']=math.exp(math.log(S['tall'])+(math.log(E['tall'])-math.log(S['tall']))*k); m['drop']=S['drop']; return m
def ev(m):
    P=pose(room(m['ax'],m['ay'],m['lift']),m['az'],m['el'],m['tall'],m['fov'],m['drop'])
    h=[px(P,p) for p in HIM]; pl=[px(P,p) for p in PILp]
    xs=[q[0] for q in h]; ys=[q[1] for q in h]
    inn=[q for q in pl if q and 0<=q[0]<=1920 and 0<=q[1]<=1080]
    pmx=max([q[0] for q in pl if q and -400<q[1]<1500] or [-9999])
    e=P[0]
    return f"him x {min(xs):.0f}..{max(xs):.0f} y {min(ys):.0f}..{max(ys):.0f} floor under {1080-max(ys):.0f} | pillar pts in frame {len(inn)} right-most {pmx:.0f} | eye ({e[0]+960:.0f},{540-e[1]:.0f}) h {e[2]:.0f}"
def L(ax,ay,lift,az,el,tall,fov=38,drop=0.06): return dict(ax=ax,ay=ay,lift=lift,az=az,el=el,tall=tall,fov=fov,drop=drop)
def run(name,S,E):
    print(name)
    for f in (8516,8540,8560,8580,8600,8620,8650,8682):
        k=(f-8516)/(8683-8516); print(' ',f,ev(mix(S,E,k)))
if __name__=='__main__':
    run('trial 9',L(158,478,18,-156,36,140),L(174,484,18,-138,27,112))
    run('A',L(165,490,18,-160,34,135),L(180,520,18,-178,24,96))
    run('B',L(170,500,18,-165,32,130),L(185,525,18,-180,22,92))
    run('C',L(175,505,18,-170,30,128),L(190,528,18,-186,22,90))
