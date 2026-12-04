import json,sys,math
sys.path.insert(0,'/home/user/workspace/scratch')
import him
BITIN=7/60; F0=2784
def run(src,dst,show=True):
    rows={}
    for l in open(src):
        r=json.loads(l); rows[r['frame']]=r
    NX,NY=668,802.5
    def twin(r):
        bit=r['bit']; px=r['x']-NX; py=NY-r['y']; far=math.hypot(px,py)
        k=1 if r['phase']=='shredded' else (0 if bit<0 else 0.5-0.5*math.cos(math.pi*min(1,max(0,bit/BITIN))))
        a=0.5*k; z0=r['z']+(25-r['z'])*k
        tip=(NX+px, NY-py*math.cos(a), z0+py*math.sin(a)); q=(far-85.6)/far
        tail=(NX+px*q, NY-py*q*math.cos(a), z0+py*q*math.sin(a))
        return tip,tail,k,math.degrees(math.atan2(-px,py))
    out={}; prev=None; pl=None
    for f in range(F0,2831):
        r=rows[f]; c=him.cam(r); tip,tail,k,b=twin(r)
        p=him.proj(c,*tip); t=him.proj(c,*tail)
        L=math.hypot(p[0]-t[0],p[1]-t[1])/2
        st=(round((p[0]-prev[0])/2),round((p[1]-prev[1])/2)) if prev else (0,0)
        g=(L/pl-1)*100 if pl else 0
        prev=p; pl=L
        out[f]=dict(step=st,sunk=r['sunk'],k=round(k,2),long=round(L),grow=round(g,1),bear=round(b,1))
        if show: print(f,r['phase'],out[f])
    json.dump(out,open(dst,'w'))
    return out
if __name__=='__main__': run(sys.argv[1],sys.argv[2])
