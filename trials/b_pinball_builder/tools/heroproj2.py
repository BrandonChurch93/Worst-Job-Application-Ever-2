import json,math,sys
sys.path.insert(0,'/tmp')
from proj import project
PAN=float(sys.argv[2]) if len(sys.argv)>2 else 0.45
TR=float(sys.argv[3]) if len(sys.argv)>3 else 0.25
LAG=float(sys.argv[4]) if len(sys.argv)>4 else 0.14
d=json.load(open(sys.argv[1]))
MID=10;Y1=26.5
steps=d['steps']
ride=None; rides={}; dip=0; dips={}; TILT=float(sys.argv[5]) if len(sys.argv)>5 else 0.5
for s in steps:
    b=s['b'][0]
    if s['t']>=22.42 and b and b[2]=='plane':
        x=b[0]-MID
        ride = x if ride is None else ride+(x-ride)*(1-math.exp(-(1/240)/LAG))
        dip += (max(0,b[1]-Y1-5.8)-dip)*(1-math.exp(-(1/240)/LAG))
    rides[round(s['t']*240)]=ride or 0; dips[round(s['t']*240)]=dip
sm=lambda t: t*t*(3-2*t)
out=[]
for f in range(6120,6181):
    t=(f-4758)/60; s=min(steps,key=lambda q:abs(q['t']-t))
    u=(t-22.70)/(23.72-22.70); w=sm(max(0,min(1,u/0.33))); x=rides[round(s['t']*240)]*w; dz=dips[round(s['t']*240)]*w*TILT
    a=[MID-0.2+x*PAN,Y1+5.8,-0.95-dz]; e=[MID+0.4+x*TR,Y1+9.4,0.9]; k=0.09*u
    e=[e[i]+(a[i]-e[i])*k for i in range(3)]
    b=s['b'][0]; p=project([b[0],b[1],-1.5],e,a)
    out.append((f,round(p[0]),round(p[1]),round(p[2]/2)))
import json as _j; _j.dump(out,open('/tmp/heropos.json','w')); print([o for o in out if o[1]<0 or o[1]>1920 or o[2]>1080]); print('clipped',[o[0] for o in out if o[1]-o[3]<0 or o[1]+o[3]>1920 or o[2]+o[3]>1080]); print(out[-6:])
