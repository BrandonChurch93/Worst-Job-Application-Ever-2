import sys; sys.path.insert(0,'/tmp')
import numpy as np, math, itertools
from throwsim import *
Fs=[6917,6918,6919,6920,6921]
REACH=0.6*BALL  # widest reach of a piece of share 1, page px (as piece1.mjs took it)
def pieces(F,law):
    P,spread,out,up,size,life,cap=law['aim'],law['spread'],law['out'],law['up'],law['size'],law['life'],law['cap']
    r=C[F]; hero=proj(F,r['hero']); hr=BALL*hero[3]/2; res=[]
    for b in r['bursts']:
        s=b['serial']; base=math.atan2(P[1]-b['at'][1],P[0]-b['at'][0])
        for i in range(5):
            lf=life[0]+(life[1]-life[0])*chance(s,i+960); age=b['age']
            if age>=lf: continue
            fade=min(1,(lf-age)/0.07)
            th=base+math.radians(spread)*(2*chance(s,i+720)-1)
            v=out[0]+(out[1]-out[0])*chance(s,i+760); u=up[0]+(up[1]-up[0])*chance(s,i+800)
            q=thrown(v,u,60,0.5,age)
            W=[b['at'][0]+math.cos(th)*q[0]*BALL, b['at'][1]+math.sin(th)*q[0]*BALL, b['at'][2]+(q[1]+0.25)*BALL]
            p=proj(F,W); k=(size[0]+(size[1]-size[0])*chance(s,i+840))*fade
            px=REACH*k*p[3]; px=min(px,cap)
            site=proj(F,b['at'])
            d=math.hypot(p[0]-hero[0],p[1]-hero[1])
            res.append(dict(id=b['id'],i=i,x=p[0],y=p[1],deep=p[2],px=px,over=d<hr+px/2+6 and p[2]<hero[2]+BALL, behind=d<hr and p[2]>=hero[2]+BALL,
                            inf=(px/2<=p[0]<=960-px/2 and px/2<=p[1]<=540-px/2 and p[2]>0), out=math.hypot(p[0]-site[0],p[1]-site[1]), air=q[1]>0))
    return res
def score(law,show=False):
    tot=[];zone=[]
    for F in Fs:
        ps=pieces(F,law)
        ok=[p for p in ps if p['inf'] and not p['over'] and not p['behind'] and p['px']>=14]
        z=[p for p in ok if 100<=p['x']<=420]
        tot.append(len(ok)); zone.append(len(z))
        if show:
            print(F,'alive',len(ps),'seen',len(ok),'zone',len(z),'over ball',sum(p['over'] for p in ps),'furthest %.0f px'%max([p['out'] for p in ok],default=0),'nearest deep %.0f'%min([p['deep'] for p in ok],default=0))
            if show>1:
                for p in ps: print('    %s.%d film %5.0f,%5.0f deep %4.0f px %3.0f out %4.0f %s%s%s'%(p['id'],p['i'],p['x'],p['y'],p['deep'],p['px'],p['out'],'' if p['inf'] else 'OUT ','OVER ' if p['over'] else '','behind' if p['behind'] else ''))
    return tot,zone
if __name__=='__main__':
    best=[]
    for ax in range(-40,161,40):
      for ay in range(-3800,-3549,50):
        for spread in (20,35,50):
          for out in ((6,14),(8,18),(10,24),(6,24)):
            for up in ((3,8),(4,9)):
              law=dict(aim=(ax,ay),spread=spread,out=out,up=up,size=(0.7,1.2),life=(10/60,14/60),cap=72)
              t,z=score(law)
              best.append((min(t),min(z),sum(t),sum(z),law,t,z))
    best.sort(key=lambda b:(min(b[0],12),min(b[1],6),b[2]+b[3]),reverse=True)
    for b in best[:12]: print(b[5],b[6],{k:b[4][k] for k in ('aim','spread','out','up')})
