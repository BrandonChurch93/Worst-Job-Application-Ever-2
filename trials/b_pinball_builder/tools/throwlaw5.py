import sys; sys.path.insert(0,'/tmp')
import math, numpy as np
from throwsim import *
FR=sorted(C.keys())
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
def span(r,u): return r[0]+(r[1]-r[0])*u
def fly(law,b,i):
    s=b['serial']; P=law['aim']
    stray=chance(s,i+1000)<law['stray'][0]
    th=math.atan2(P[1]-b['at'][1],P[0]-b['at'][0])+law['spread']*(2*chance(s,i+720)-1)+(law['stray'][1] if stray else 0)
    v=span(law['out'],chance(s,i+760))*(span(law['stray'][2:4],chance(s,i+1040)) if stray else 1)
    u=span(law['up'],chance(s,i+800))
    lf=min(span(law['life'],chance(s,i+960)), skipped(v,u,60,0.5,1e9,*law['skip'])[2]+law['rest'])
    return th,v,u,lf,stray
def pieces(F,law,flyf=fly):
    r=C[F]; hero=proj(F,r['hero']); hr=BALL*hero[3]/2; res=[]
    for b in r['bursts']:
        s=b['serial']
        for i in range(5):
            th,v,u,lf,stray=flyf(law,b,i); age=b['age']
            if age>=lf: continue
            fade=min(1,(lf-age)/0.07)
            x,z,rest=skipped(v,u,60,0.5,age,*law['skip'])
            W=[b['at'][0]+math.cos(th)*x*BALL, b['at'][1]+math.sin(th)*x*BALL, b['at'][2]+(z+0.25)*BALL]
            p=proj(F,W); full=(0.7+0.5*chance(s,i+840))*fade
            d=math.hypot(p[0]-hero[0],p[1]-hero[1])/hr
            keep=min(1,max(0,(d-1.8)/0.6))
            full*=keep
            cap=span(law['reach'],chance(s,i+840))*fade
            px=min(0.6*BALL*full*p[3],cap) if full>0 else 0
            inf=(0<=p[0]<=960 and 0<=p[1]<=540 and p[2]>0)
            res.append(dict(id=b['id'],i=i,x=p[0],y=p[1],px=px,keep=keep,d=d,inf=inf,stray=stray,age=age*60,lf=lf*60,fade=fade,east=p[0]>hero[0],W=W,hx=hero[0],hy=hero[1],hr=hr))
    return res
def table(law,flyf=fly,frames=None):
    allp={}
    for F in (frames or FR):
        for p in pieces(F,law,flyf): allp.setdefault((p['id'],p['i']),{})[F]=p
    return allp
