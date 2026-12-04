import him, json, math, numpy as np, itertools, sys
R=him.rows('/home/user/workspace/scratch/cam25.jsonl')
MOUTH=(668-960,540-800)
def raw(v,push=1):
    tilt=math.radians(v[0]); az=math.radians(v[1]); d=v[2]*push
    t=np.array([MOUTH[0]+v[3],MOUTH[1]+v[4],v[5]])
    eye=t+np.array([d*math.sin(tilt)*math.sin(az),-d*math.sin(tilt)*math.cos(az),d*math.cos(tilt)])
    return dict(eye=eye,target=t,up=np.array([0,1.,0]),fov=v[6])
WORD=[(668+dx,832.5+dy,36) for dx in (-42,42) for dy in (-6,6)]
def check(v,a,b,drift=0.975,step=3):
    least=1e9; word=None; tall=[]; ok=True
    for f in list(range(a,b+1,step))+[b]:
        push=1+(drift-1)*(f-a)/(b-a)
        cc=him.cam(raw(v,push)); r=R[f]
        pts=[(p[0]/2,p[1]/2) for p in him.outline(r,cc)]
        hs=[him.proj(cc,h['x'],h['y'],h['z']) for h in r['hands']]
        hp=[(p[0]/2,p[1]/2) for p in hs]
        mid=((r['hands'][0]['x']+r['hands'][1]['x'])/2,(r['hands'][0]['y']+r['hands'][1]['y'])/2)
        tp=[him.proj(cc,mid[0]+dx,mid[1]+14,26) for dx in (-26,26)]
        tp=[(p[0]/2,p[1]/2) for p in tp]
        m=1e9
        for (x,y),pad in [(p,20) for p in pts]+[(p,30) for p in hp]+[(p,24) for p in tp]:
            m=min(m,x-pad,960-x-pad,y-pad,540-y-pad)
        least=min(least,m)
        ys=[p[1] for p in pts]; tall.append(max(ys)-min(ys))
        wp=[him.proj(cc,*w) for w in WORD]; wy=[p[1]/2 for p in wp]
        w='in' if max(wy)<520 else 'out' if min(wy)>545 else 'cut'
        word=w if word in (None,w) else 'mixed'
    return least,word,min(tall),max(tall)
if __name__=='__main__':
    name,a,b,tilt,az=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),float(sys.argv[4]),float(sys.argv[5])
    best=[]
    for dist,dx,dy in itertools.product(range(200,440,20),range(-40,41,10),range(10,121,10)):
        v=[tilt,az,dist,dx,dy,14,22,0]
        least,word,t0,t1=check(v,a,b)
        if least>=0 and word in ('in','out'): best.append((dist,dx,dy,round(least),word,round(t0),round(t1)))
    best.sort()
    print(name,tilt,az,best[:6])
