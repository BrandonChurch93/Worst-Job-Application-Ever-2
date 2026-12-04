import sys; sys.path.insert(0,'/tmp')
import numpy as np, math
from throwsim import *
Fs=[6917,6918,6919,6920,6921]
REACH=0.6*BALL
def pieces(F,law):
    r=C[F]; hero=proj(F,r['hero']); hr=BALL*hero[3]/2; res=[]
    for b in r['bursts']:
        s=b['serial']; P=law['aim']; base=math.atan2(P[1]-b['at'][1],P[0]-b['at'][0])
        for i in range(5):
            lf=law['life'][0]+(law['life'][1]-law['life'][0])*chance(s,i+960); age=b['age']
            if age>=lf: continue
            fade=min(1,(lf-age)/0.07)
            th=base+math.radians(law['spread'])*(2*chance(s,i+720)-1)
            v=law['out'][0]+(law['out'][1]-law['out'][0])*chance(s,i+760); u=law['up'][0]+(law['up'][1]-law['up'][0])*chance(s,i+800)
            q=thrown(v,u,60,0.5,age)
            W=[b['at'][0]+math.cos(th)*q[0]*BALL, b['at'][1]+math.sin(th)*q[0]*BALL, b['at'][2]+(q[1]+0.25)*BALL]
            p=proj(F,W); k=(0.7+0.5*chance(s,i+840))*fade
            cap=(law['reach'][0]+(law['reach'][1]-law['reach'][0])*chance(s,i+840))*fade
            px=min(REACH*k*p[3],cap); site=proj(F,b['at']); d=math.hypot(p[0]-hero[0],p[1]-hero[1])
            res.append(dict(id=b['id'],i=i,x=p[0],y=p[1],deep=p[2],px=px,over=d<hr+px/2+6 and p[2]<hero[2]+BALL,behind=d<hr and p[2]>=hero[2]+BALL,
                inf=(px/2<=p[0]<=960-px/2 and px/2<=p[1]<=540-px/2 and p[2]>0),out=math.hypot(p[0]-site[0],p[1]-site[1])))
    return res
def score(law,show=0):
    tot=[];zone=[];lap=[]
    for F in Fs:
        ps=pieces(F,law); ok=[p for p in ps if p['inf'] and not p['over'] and not p['behind'] and p['px']>=20]
        z=[p for p in ok if 100<=p['x']<=420]; tot.append(len(ok)); zone.append(len(z))
        l=sum(1 for a in range(len(ok)) for c in range(a) if math.hypot(ok[a]['x']-ok[c]['x'],ok[a]['y']-ok[c]['y'])<(ok[a]['px']+ok[c]['px'])*0.4); lap.append(l)
        if show:
            print(F,'alive',len(ps),'seen',len(ok),'zone',len(z),'touching pairs',l,'hidden by the ball',sum(p['over'] or p['behind'] for p in ps),'furthest %.0f'%max([p['out'] for p in ok],default=0),'nearest deep %.0f'%min([p['deep'] for p in ok],default=0),'box x %.0f..%.0f y %.0f..%.0f'%(min(p['x'] for p in ok),max(p['x'] for p in ok),min(p['y'] for p in ok),max(p['y'] for p in ok)))
            if show>1:
                for p in ps: print('    %s.%d film %5.0f,%5.0f deep %4.0f px %3.0f %s%s%s'%(p['id'],p['i'],p['x'],p['y'],p['deep'],p['px'],'' if p['inf'] else 'OUT ','OVER ' if p['over'] else '','behind' if p['behind'] else ''))
    return tot,zone,lap
if __name__=='__main__':
    best=[]
    for ax in (40,80,120,160):
      for ay in (-3750,-3700,-3650,-3600,-3550):
        for spread in (20,35,50,70):
          for out in ((8,18),(6,22),(10,26),(4,20)):
            for life in ((10/60,14/60),(13/60,17/60)):
              law=dict(aim=(ax,ay),spread=spread,out=out,up=(3,8),life=life,reach=(34,72))
              t,z,l=score(law); best.append((min(min(t),14),min(min(z),8),-sum(l),sum(t),law,t,z,l))
    best.sort(key=lambda b:b[:4],reverse=True)
    for b in best[:14]: print(b[5],b[6],b[7],{k:(b[4][k] if k!='life' else [round(x*60) for x in b[4][k]]) for k in ('aim','spread','out','life')})
