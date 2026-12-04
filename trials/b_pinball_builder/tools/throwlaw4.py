import sys; sys.path.insert(0,'/tmp')
import numpy as np, math
from PIL import Image
from throwsim import *
Fs=[6917,6918,6919,6920,6921]; NAME={6917:'35.98',6918:'36.00',6919:'36.02',6920:'36.03',6921:'36.05'}
M={}
for F in Fs:
    a=np.asarray(Image.open('/tmp/thr11/ab-%s.png'%NAME[F]).convert('RGB')).astype(int)
    m=((a[:,:,0]>185)&(a[:,:,0]-a[:,:,2]>105)).astype(float)
    M[F]=np.cumsum(np.cumsum(np.pad(m,((1,0),(1,0))),0),1)
def flame(F,x,y,r):
    x0=int(max(0,x-r)); x1=int(min(960,x+r)); y0=int(max(0,y-r)); y1=int(min(540,y+r))
    if x1<=x0 or y1<=y0: return 1
    c=M[F]; return (c[y1,x1]-c[y0,x1]-c[y1,x0]+c[y0,x0])/((x1-x0)*(y1-y0))
REACH=0.6*BALL
def skipped(out,up,fall,start,t,kz,kx,least):
    land=(up+math.sqrt(up*up+2*fall*start))/fall
    if t<=land: return out*t,start+up*t-0.5*fall*t*t,-1
    x=out*land; t0=land; v=fall*land-up; o=out
    while True:
        v*=kz; o*=kx
        if v<least: return x,0,t0
        hop=2*v/fall
        if t<=t0+hop: u=t-t0; return x+o*u, v*u-0.5*fall*u*u,-1
        x+=o*hop; t0+=hop
def pieces(F,law):
    r=C[F]; hero=proj(F,r['hero']); hr=BALL*hero[3]/2; res=[]
    for b in r['bursts']:
        s=b['serial']; P=law['aim']; base=math.atan2(P[1]-b['at'][1],P[0]-b['at'][0])
        for i in range(5):
            lf=law['life'][0]+(law['life'][1]-law['life'][0])*chance(s,i+960); age=b['age']
            stray=chance(s,i+1000)<law['stray'][0]
            th=base+math.radians(law['spread'])*(2*chance(s,i+720)-1)+(math.radians(law['stray'][1]) if stray else 0)
            v=(law['out'][0]+(law['out'][1]-law['out'][0])*chance(s,i+760))*((law['stray'][2]+(law['stray'][3]-law['stray'][2])*chance(s,i+1040)) if stray else 1); u=law['up'][0]+(law['up'][1]-law['up'][0])*chance(s,i+800)
            x,z,rest=skipped(v,u,60,0.5,age,*law['skip'])
            if rest>=0: lf=min(lf,rest+4/60)
            if age>=lf: continue
            fade=min(1,(lf-age)/0.07)
            W=[b['at'][0]+math.cos(th)*x*BALL, b['at'][1]+math.sin(th)*x*BALL, b['at'][2]+(z+0.25)*BALL]
            p=proj(F,W); k=(0.7+0.5*chance(s,i+840))*fade
            cap=(law['reach'][0]+(law['reach'][1]-law['reach'][0])*chance(s,i+840))*fade
            px=min(REACH*k*p[3],cap); site=proj(F,b['at']); d=math.hypot(p[0]-hero[0],p[1]-hero[1])
            inf=(px/2<=p[0]<=960-px/2 and px/2<=p[1]<=540-px/2 and p[2]>0)
            res.append(dict(id=b['id'],i=i,x=p[0],y=p[1],deep=p[2],px=px,over=d<hr+px/2+6,inf=inf,fl=flame(F,p[0],p[1],px/2) if inf else 1,out=math.hypot(p[0]-site[0],p[1]-site[1]),stray=stray,rest=rest>=0,east=p[0]>hero[0]+hr+px/2,W=W))
    return res
def good(p): return p['inf'] and not p['over'] and p['px']>=24 and p['fl']<0.35
def score(law,show=0):
    tot=[];zone=[];lap=[];east=[]
    for F in Fs:
        ps=pieces(F,law); ok=[p for p in ps if good(p)]
        z=[p for p in ok if 100<=p['x']<=420]; tot.append(len(ok)); zone.append(len(z))
        east.append(sum(1 for p in ok if p['east'] and p['id'] in ('fx.201','fx.202')))
        l=sum(1 for a in range(len(ok)) for c in range(a) if math.hypot(ok[a]['x']-ok[c]['x'],ok[a]['y']-ok[c]['y'])<(ok[a]['px']+ok[c]['px'])*0.4); lap.append(l)
        if show:
            print(F,'alive',len(ps),'seen',len(ok),'zone',len(z),'touching',l,'in flame',sum(p['inf'] and p['fl']>=0.35 for p in ps),'at rest',sum(p['rest'] for p in ps),'east all',sum(1 for p in ok if p['east']),'east young',east[-1])
            if show>1:
                for p in ok: print('     %s.%d %s at %.0f,%.0f %.0f px%s'%(p['id'],p['i'],'stray' if p['stray'] else '',p['x'],p['y'],p['px'],' EAST' if p['east'] else ''))
    return tot,zone,lap,east
BASE=dict(aim=(160.3,-3750.2),spread=math.degrees(0.44),out=(8,18),up=(-2,3),life=(13/60,17/60),reach=(34,72),skip=(0.45,0.7,1.2),stray=(0,0,1,1))
if __name__=='__main__':
    print(score(BASE,1))
    best=[]
    for share in (0.3,0.4,0.5):
      for turn in (-30,-45,-60,-75,-90,30,45,60,90,180):
        for fast in (1,1.5,2,2.5):
          for kx in (0.6,0.8):
            law=dict(BASE,stray=(share,turn,fast),skip=(0.45,kx,1.2))
            t,z,l,e=score(law); best.append((min(max(e[0],e[1]),3),min(min(t),14),min(min(z),8),-sum(l),sum(t),law,t,z,l,e))
    best.sort(key=lambda b:b[:5],reverse=True)
    for b in best[:14]: print(b[6],b[7],b[8],b[9],b[5]['stray'],b[5]['skip'])
