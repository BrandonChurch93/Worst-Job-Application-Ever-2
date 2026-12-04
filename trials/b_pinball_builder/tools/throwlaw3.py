import sys; sys.path.insert(0,'/tmp')
import numpy as np, math
from PIL import Image
from throwsim import *
Fs=[6917,6918,6919,6920,6921]; NAME={6917:'35.98',6918:'36.00',6919:'36.02',6920:'36.03',6921:'36.05'}
M={}
for F in Fs:
    a=np.asarray(Image.open('/tmp/thr2/ab-%s.png'%NAME[F]).convert('RGB')).astype(int)
    m=((a[:,:,0]>185)&(a[:,:,0]-a[:,:,2]>105)).astype(float)
    c=np.cumsum(np.cumsum(np.pad(m,((1,0),(1,0))),0),1); M[F]=c
def flame(F,x,y,r):
    x0=int(max(0,x-r)); x1=int(min(960,x+r)); y0=int(max(0,y-r)); y1=int(min(540,y+r))
    if x1<=x0 or y1<=y0: return 1
    c=M[F]; return (c[y1,x1]-c[y0,x1]-c[y1,x0]+c[y0,x0])/((x1-x0)*(y1-y0))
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
            inf=(px/2<=p[0]<=960-px/2 and px/2<=p[1]<=540-px/2 and p[2]>0)
            res.append(dict(id=b['id'],i=i,x=p[0],y=p[1],deep=p[2],px=px,over=d<hr+px/2+6,inf=inf,fl=flame(F,p[0],p[1],px/2) if inf else 1,out=math.hypot(p[0]-site[0],p[1]-site[1])))
    return res
def good(p): return p['inf'] and not p['over'] and p['px']>=24 and p['fl']<0.35
def score(law,show=0):
    tot=[];zone=[];lap=[]
    for F in Fs:
        ps=pieces(F,law); ok=[p for p in ps if good(p)]
        z=[p for p in ok if 100<=p['x']<=420]; tot.append(len(ok)); zone.append(len(z))
        l=sum(1 for a in range(len(ok)) for c in range(a) if math.hypot(ok[a]['x']-ok[c]['x'],ok[a]['y']-ok[c]['y'])<(ok[a]['px']+ok[c]['px'])*0.4); lap.append(l)
        if show: print(F,'alive',len(ps),'seen',len(ok),'zone',len(z),'touching',l,'in flame',sum(p['inf'] and p['fl']>=0.35 for p in ps),'small',sum(p['inf'] and p['px']<24 for p in ps),'furthest out %.0f'%max([p['out'] for p in ok],default=0))
    return tot,zone,lap
if __name__=='__main__':
    print(score(dict(aim=(160.3,-3750.2),spread=20,out=(4,20),up=(3,8),life=(13/60,17/60),reach=(34,72)),1))
    best=[]
    for ax in (0,60,120,180,240):
      for ay in (-3800,-3750,-3700,-3650,-3600):
        for spread in (20,35,50):
          for out in ((4,20),(8,18),(6,26),(10,30)):
            for up in ((3,8),(0,4),(1,6),(-2,3)):
              for reach in ((34,72),(44,74)):
                law=dict(aim=(ax,ay),spread=spread,out=out,up=up,life=(13/60,17/60),reach=reach)
                t,z,l=score(law); best.append((min(min(t),14),min(min(z),8),-sum(l),sum(t),law,t,z,l))
    best.sort(key=lambda b:b[:4],reverse=True)
    for b in best[:12]: print(b[5],b[6],b[7],{k:b[4][k] for k in ('aim','spread','out','up','reach')})
