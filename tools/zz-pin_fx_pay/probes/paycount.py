import json, sys, math
import numpy as np
views=json.load(open('/tmp/views.json'))
NEAR=(1.6,3.4)
def ss(a,b,x):
    t=min(1,max(0,(x-a)/(b-a))); return t*t*(3-2*t)
def count(path,n,verbose=True):
    d=json.load(open(path)); v=views[str(n)]
    eye=np.array(v['eye']); f=np.array(v['at'])-eye; f/=np.linalg.norm(f)
    up=np.array([0,0,1.0]); r=np.cross(f,up); r/=np.linalg.norm(r); u=np.cross(r,f)
    th=math.tan(math.radians(v['fov'])/2); tw=th*16/9
    def cam(p):
        q=np.array(p)-eye; return np.array([q@r,q@u,q@f])
    tot={}; allc=0; before=beside=behind=0; over=0
    for k,s in (d or {}).items():
        if k.startswith('id:'): continue
        pts=np.array(s['pts']).reshape(-1,4); h=s['hero']; him=cam(h[:3]) if h[3]>0 else None
        c=0
        for x,y,z,sc in pts:
            c3=cam((x,y,z)); dz=c3[2]
            if dz<=0.05: continue
            if abs(c3[0]/dz)>tw or abs(c3[1]/dz)>th: continue
            far=ss(NEAR[0]*s['near'],NEAR[1]*s['near'],dz)
            keep=1
            if him is not None:
                scale=min(6,him[2]/dz); off=math.hypot(c3[0]*scale-him[0],c3[1]*scale-him[1])/h[3]
                reach=1+s['grain']*scale; keep=ss(reach+0.05,reach+0.05+s.get('band',0.65),off)
                if off<1 and far*keep*sc>0.02 and dz<him[2]: over+=1
            if far*keep*sc<0.25: continue
            c+=1
            if him is not None:
                if dz<him[2]-0.5: before+=1
                elif dz>him[2]+0.5: behind+=1
                else: beside+=1
        tot[k]=(c,len(pts)); allc+=c
    if verbose:
        for k,(c,m) in tot.items(): print('  ',k,c,'of',m)
    print(n,'coins in the picture:',allc,'| before him',before,'beside',beside,'behind',behind,'| over his glass',over)
import glob,os
for p in sorted(glob.glob(sys.argv[1]+'/f*.json')):
    n=int(os.path.basename(p)[1:7])-3516
    count(p,n,len(sys.argv)>2)

def why(path,n,key):
    d=json.load(open(path)); v=views[str(n)]; s=d[key]
    eye=np.array(v['eye']); f=np.array(v['at'])-eye; f/=np.linalg.norm(f)
    up=np.array([0,0,1.0]); r=np.cross(f,up); r/=np.linalg.norm(r); u=np.cross(r,f)
    th=math.tan(math.radians(v['fov'])/2); tw=th*16/9
    cam=lambda p:(lambda q:np.array([q@r,q@u,q@f]))(np.array(p)-eye)
    h=s['hero']; him=cam(h[:3])
    R=dict(behindlens=0,outpic=0,near=0,hero=0,small=0,ok=0)
    pts=np.array(s['pts']).reshape(-1,4)
    for x,y,z,sc in pts:
        c3=cam((x,y,z)); dz=c3[2]
        if dz<=0.05: R['behindlens']+=1; continue
        if abs(c3[0]/dz)>tw or abs(c3[1]/dz)>th: R['outpic']+=1; continue
        far=ss(NEAR[0]*s['near'],NEAR[1]*s['near'],dz)
        scale=min(6,him[2]/dz); off=math.hypot(c3[0]*scale-him[0],c3[1]*scale-him[1])/h[3]
        reach=1+s['grain']*scale; keep=ss(reach+0.05,reach+0.05+s.get('band',0.65),off)
        if sc<0.25: R['small']+=1
        elif far<0.5: R['near']+=1
        elif keep*far*sc<0.25: R['hero']+=1
        else: R['ok']+=1
    print(n,key,R,'him depth %.2f'%him[2], 'y range %.1f..%.1f z %.1f..%.1f x %.1f..%.1f'%(pts[:,1].min(),pts[:,1].max(),pts[:,2].min(),pts[:,2].max(),pts[:,0].min(),pts[:,0].max()))
if len(sys.argv)>3:
    why('/tmp/c1/f004170.json',654,'pinball-pay.flock.lead'); why('/tmp/c1/f004170.json',654,'pinball-pay.coins.505'); why('/tmp/c1/f004170.json',654,'pinball-pay.flock.stream'); why('/tmp/c1/f004163.json',647,'pinball-pay.flock.lead')
