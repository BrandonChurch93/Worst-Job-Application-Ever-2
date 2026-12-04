import him, json, math, numpy as np, itertools
R=him.rows('/home/user/workspace/scratch/cam24.jsonl')
def glide(t):
    u=min(1,max(0,t)); return u*u*u*(u*(u*6-15)+10)
MOUTH=(668-960,540-800)
def raw(v,push=1):
    tilt=math.radians(v[0]); az=math.radians(v[1]); d=v[2]*push
    t=np.array([MOUTH[0]+v[3],MOUTH[1]+v[4],v[5]])
    eye=t+np.array([d*math.sin(tilt)*math.sin(az),-d*math.sin(tilt)*math.cos(az),d*math.cos(tilt)])
    return dict(eye=eye,target=t,up=np.array([0,1.,0]),fov=v[6])
def lens(f,A,PRE,p=1):
    o=R[f]['own']; k=glide(((f-2419)/72)**p)
    B=lambda a,c,b: (1-k)**2*np.array(a)+2*k*(1-k)*np.array(c)+k*k*np.array(b)
    return dict(eye=B(o['eye'],A['eye'],PRE['eye']),target=B(o['target'],A['target'],PRE['target']),up=B(o['up'],A['up'],PRE['up']),fov=float(B(o['fov'],A['fov'],PRE['fov'])))
def look(f,c):
    cc=him.cam(c); pts=him.outline(R[f],cc)
    ys=[p[1]/2 for p in pts]; xs=[p[0]/2 for p in pts]
    m=him.proj(cc,668,800,20)
    return min(ys),max(ys),min(xs),max(xs),m[0]/2,m[1]/2
if __name__=='__main__':
    PRE=raw([44,6,342,0,52,10,22,0])
    best=[]
    for tilt,dist,dy,p in itertools.product((20,30,40,50),(500,700,900,1200),(60,120,180,240),(1,1.3)):
        A=raw([tilt,6,dist,0,dy,10,22,0])
        top=1e9; mouth=0
        for f in range(2419,2492):
            t,b,l,r,mx,my=look(f,lens(f,A,PRE,p))
            top=min(top,t)
            if f>=2455: mouth=max(mouth,my)
        best.append((top,mouth,tilt,dist,dy,p))
    best.sort(key=lambda b:-min(b[0]-20,470-b[1]))
    for b in best[:12]: print('top %.0f mouth %.0f tilt %d dist %d dy %d p %.1f'%b)
