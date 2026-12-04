# the one fire's way by the shader's own rule, from the hook's data. usage: way2.py DIR morph0 morph1 mean f...
import sys, json, numpy as np
d=sys.argv[1]; m0,m1=float(sys.argv[2]),float(sys.argv[3]); mean=int(sys.argv[4]); LOW,RISE,R0,R1=0.2,0.6,0.25,0.15
def ss(a,b,x):
    t=min(1,max(0,(x-a)/(b-a))); return t*t*(3-2*t)
prev=None
for f in sys.argv[5:]:
    try: c=json.load(open(f'{d}/{f}.json'))
    except Exception: continue
    x=c.get('pfx'); cam=c.get('pfxCam')
    if not x or not cam: print(f,'no body'); continue
    M=np.array(cam).reshape(4,4).T
    hv=(M@np.array(list(x['hero'])+[1.0]))[:3]; eh=-hv/np.linalg.norm(hv)
    up=(M@np.array([0,0,1,0.0]))[:3]; up/=np.linalg.norm(up)
    mv=np.zeros(2); row=[]
    for m in range(mean):
        pj=x['ways'][m]; mo=min(1,max(0,(pj[3]-m0)/(m1-m0)))
        w=(M@np.array(pj[:3]+[0.0]))[:3]; w/=max(np.linalg.norm(w),1e-5)
        s3=w+up*(R0+R1*pj[3]); s3=s3-eh*np.dot(s3,eh); b3=w-eh*np.dot(w,eh)
        nb=np.linalg.norm(b3[:2]); d2=(b3[:2]/nb if nb>1e-4 else np.array([0,1.0]))*ss(0.1,0.5,np.linalg.norm(b3))
        q2=np.array([d2[0],max(d2[1],-LOW)+RISE]); q2/=np.linalg.norm(q2)
        angS=np.arctan2(s3[1],s3[0]); aQ=np.arctan2(q2[1],q2[0]); dA=aQ-angS; dA-=np.floor(dA/(2*np.pi)+0.5)*2*np.pi
        am=angS+dA*mo; mv+=[np.cos(am),np.sin(am)]
        if m==0: row=[np.degrees(angS),np.degrees(aQ),np.degrees(dA),mo,np.linalg.norm(s3),np.linalg.norm(b3)]
    ang=np.degrees(np.arctan2(mv[1],mv[0]))
    t='' if prev is None else ' turn %+4.0f'%(((ang-prev+180)%360)-180)
    print(f"{f} rate {x['rate']:.2f} slow {x['slowRun']:.2f} body {x['bodyK']:.2f} | streak {row[0]:5.0f} (seen {row[4]:.2f})  body rule {row[1]:5.0f} (seen {row[5]:.2f})  dA {row[2]:5.0f}  share {row[3]:.2f} | way {ang:5.0f}{t}")
    prev=ang
