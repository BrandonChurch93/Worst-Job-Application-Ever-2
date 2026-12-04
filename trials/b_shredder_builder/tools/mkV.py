import sys, json, math; sys.path.insert(0,'.')
import numpy as np
import sheetQ as q
from PIL import Image
q.h.OUT='/home/user/workspace/scratch/V/'
OR=(255,170,60); W=(220,220,220)
cam={}
for l in open('cam13.jsonl'):
    d=json.loads(l); cam[d['frame']]=d
def proj(d,p):
    e=np.array(d['eye']); t=np.array(d['target']); up=np.array(d['up'])
    f=t-e; f/=np.linalg.norm(f); r=np.cross(f,up); r/=np.linalg.norm(r); u=np.cross(r,f)
    v=np.array(p)-e; z=v@f; h=math.tan(math.radians(d['fov'])/2)
    return 960+ (v@r)/z/h*540, 540-(v@u)/z/h*540
D=dict(let=0.12,fled=0.38,held=0.48,jerk=0.07,slid=[0.36,0.8],claw=[0.1,0.03],again=0.66,jerkLong=0.085,slips=[0.775,0.905],slip=0.1,slipFor=0.035,grip=0.012,caught=1.035)
LOST=1.1
cl=lambda x:max(0,min(1,x)); lerp=lambda a,b,t:a+(b-a)*t
def slipped(u):
    v=min(u,D['caught'])
    part=lambda a,b,at=None:cl(((v if at is None else at)-a)/(b-a))
    if v<D['held']: return 0.03*part(D['fled'],D['held'])
    if v<D['held']+D['jerk']: return lerp(0.03,D['slid'][0],part(D['held'],D['held']+D['jerk'])**1.6)
    if v<D['again']: return D['slid'][0]-D['claw'][0]*(1-(1-part(D['held']+D['jerk'],D['again']))**2)
    if v<D['again']+D['jerkLong']: return lerp(D['slid'][0]-D['claw'][0],D['slid'][1],part(D['again'],D['again']+D['jerkLong'])**1.15)
    at=D['slid'][1]-D['claw'][1]*(1-(1-part(D['again']+D['jerkLong'],D['slips'][0]))**2)
    for fr in D['slips']: at+=D['slip']*part(fr,fr+D['slipFor'])**1.6-D['grip']*(1-(1-part(fr+D['slipFor'],fr+0.085))**2)
    return lerp(at,1,part(D['caught'],LOST,u)**1.8)
way=123.8
J='TRIAL v11 frames (the drag is unchanged since), behind CINE.on, UNCOMMITTED, on c73385a2 over join cb4be3a6 (agent/c8s-shredder); draft (2 samples); tests/b-video.test.ts fails on the clean join too (not mine to mend).'
TW,TH=190,400
prev=slipped((2808-2763)/60)*way
for name,rng in (('sheetV-1.png',range(2809,2819)),('sheetV-2.png',range(2819,2829))):
    cells=[]
    for f in rng:
        d=cam[f]; x,y=proj(d,(d['x']-960,540-d['y'],d['z'])); x/=2; y/=2
        x0=int(max(0,min(960-TW,x-110))); y0=int(max(0,min(540-TH,y-20)))
        u=(f-2763)/60; w=slipped(u)*way
        p='/tmp/v%d.png'%f; Image.open(q.P(f)).resize((960,540),Image.LANCZOS).crop((x0,y0,x0+TW,y0+TH)).save(p)
        cells.append((p,str(f),'%.1f (%+.1f)'%(w,w-prev))); prev=w
    q.row(name,cells,TW,TH,10,[("SHEET "+name[5:8]+", the drag (F ruling): every frame %d to %d, he and the cutter row cut from the frame at 960, each cut placed on his tip (real size is over the limit: he is about 500 by 660 px at 1920). Under each: the way lost toward the mouth in page px and the change from the frame before, STATED from the code's curve (not measured on the picture); 1 page px is about 9 to 12 px at 1920 here. "%(rng[0],rng[-1])+J,W),("WORST OPEN FAULT: the slips (2811 to 2812, 2818 to 2820; 11 and 12 page px by the code) must be judged by how deep his tail stands in the cutters, since each cut follows his tip. The stem does not bend (the acting's). Grey wind streaks stand on the page west of him, outside the wedge between him and the mouth. Below the bar until you say otherwise.",OR)],1)
