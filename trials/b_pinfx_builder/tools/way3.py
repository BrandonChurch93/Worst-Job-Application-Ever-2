# sim of round 8's turn: share by film frames into the slowing (first slowed frame F0 = 6551 -> into 1). usage: way3.py DIR a b mean f...
import sys, json, numpy as np
d=sys.argv[1]; ta,tb=float(sys.argv[2]),float(sys.argv[3]); mean=int(sys.argv[4]); LOW,RISE,R0,R1=0.2,0.6,0.25,0.15; m0,m1=0.08,0.3
def ss(a,b,x):
    t=min(1,max(0,(x-a)/(b-a))); return t*t*(3-2*t)
prev=None; out=[]
for f in sys.argv[5:]:
    c=json.load(open(f'{d}/{f}.json')); x=c.get('pfx'); cam=c.get('pfxCam')
    if not x or not cam: continue
    M=np.array(cam).reshape(4,4).T
    hv=(M@np.array(list(x['hero'])+[1.0]))[:3]; eh=-hv/np.linalg.norm(hv)
    up=(M@np.array([0,0,1,0.0]))[:3]; up/=np.linalg.norm(up)
    mv=np.zeros(2); into=int(f)-6550
    for m in range(mean):
        pj=x['ways'][m]; nj=max(0,into-m)
        mo=min(min(1,max(0,(nj-ta)/(tb-ta))), min(1,max(0,(pj[3]-m0)/(m1-m0))))
        w=(M@np.array(pj[:3]+[0.0]))[:3]; w/=max(np.linalg.norm(w),1e-5)
        s3=w+up*(R0+R1*pj[3]); s3=s3-eh*np.dot(s3,eh); b3=w-eh*np.dot(w,eh)
        nb=np.linalg.norm(b3[:2]); d2=(b3[:2]/nb if nb>1e-4 else np.array([0,1.0]))*ss(0.1,0.5,np.linalg.norm(b3))
        q2=np.array([d2[0],max(d2[1],-LOW)+RISE]); q2/=np.linalg.norm(q2)
        angS=np.arctan2(s3[1],s3[0]); aQ=np.arctan2(q2[1],q2[0]); dA=aQ-angS; dA-=np.floor(dA/(2*np.pi)+0.5)*2*np.pi
        if m==0: sense=1 if dA>=0 else -1
        elif dA*sense<0 and abs(dA)>np.pi/2: dA+=sense*2*np.pi
        am=angS+dA*mo; mv+=[np.cos(am),np.sin(am)]
    ang=np.degrees(np.arctan2(mv[1],mv[0]))
    t=0 if prev is None else ((ang-prev+180)%360)-180
    out.append('%s:%.0f(%+.0f)'%(f[2:],ang,t)); prev=ang
print(' '.join(out))
