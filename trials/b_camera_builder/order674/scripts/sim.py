import math, sys
import numpy as np
A=dict(at=(-452.75,56.5,32.219),az=-100,el=45,tall=700,fov=40)
def B(az,el,tall,fov,px,py,lift): return dict(at=(px-960,540-py,lift),az=az,el=el,tall=tall,fov=fov)
def mix(a,b,k):
    L=lambda x,y:x+(y-x)*k
    return dict(at=tuple(L(a['at'][i],b['at'][i]) for i in range(3)),az=L(a['az'],b['az']),el=L(a['el'],b['el']),tall=math.exp(L(math.log(a['tall']),math.log(b['tall']))),fov=L(a['fov'],b['fov']))
def cam(r):
    a=math.radians(r['az']); e=math.radians(r['el']); d=r['tall']/2/math.tan(math.radians(r['fov'])/2)
    ce,se,ca,sa=math.cos(e),math.sin(e),math.cos(a),math.sin(a)
    f=-np.array([ce*ca,ce*sa,se]); up=np.array([-se*ca,-se*sa,ce]); rt=np.cross(f,up); eye=np.array(r['at'])-f*d
    return eye,f,up,rt,270/math.tan(math.radians(r['fov'])/2)
def box(c,pts):
    eye,f,up,rt,k=c; v=np.array(pts,float)-eye; z=v@f
    if z.min()<=1: return None
    x=480+k*(v@rt)/z; y=270-k*(v@up)/z; return [round(t) for t in (x.min(),y.min(),x.max(),y.max())]
sm=lambda x: x*x*(3-2*x)
def drive(o): 
    pts=[(11997,0),(11998,20.8),(12001,70.2),(12005,105.3),(12010,109.7)]
    if o<=11997: return 0
    for (a,va),(b,vb) in zip(pts,pts[1:]):
        if o<=b: return va+(vb-va)*(o-a)/(b-a)
    return 109.7
def hull(o):
    d=drive(o); x,y=829+0.997*d,544+0.076*d
    if o>12020:
        t=min(1,(o-12020)/40); x+= (960-x)*t; y+=(650-y)*t
    return x-960,540-y
HE=(-745,78)
def run(name,b,m0,m1,frames):
    print(name,b)
    for o in frames:
        whole=(o-11991)/106; x=min(1,max(0,(whole-m0/106)/((m1-m0)/106))); r=mix(A,b,sm(x)) if 0<x<1 else (A if x<=0 else b)
        c=cam(r); hx,hy=hull(o); rad=170 if o<12030 else 170+90*min(1,(o-12030)/30); top=320 if o<12021 else 320-190*min(1,(o-12021)/39)
        hp=[(hx+rad*math.cos(a),hy+rad*math.sin(a),0) for a in np.linspace(0,6.283,12,endpoint=False)]+[(hx,hy,top)]
        he=[(HE[0],HE[1],0),(HE[0],HE[1],130),(HE[0]-35,HE[1],65),(HE[0]+35,HE[1],65)]
        print(' own',o,'played',o-391,'k %.2f'%sm(x),'he',box(c,he),'hull',box(c,hp),'el %.0f'%r['el'])
if __name__=='__main__':
    fr=[11997,12001,12005,12009,12013,12017,12021,12025,12029,12031,12041,12061,12095]
    run('P',B(-135,10,880,55,720,420,40),6,38,fr)
    run('Q',B(-145,10,760,55,640,500,140),6,38,fr)
