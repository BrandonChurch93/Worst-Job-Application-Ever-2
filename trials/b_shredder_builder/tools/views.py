import sys, math, json
sys.path.insert(0,'/home/user/workspace/scratch')
import him, numpy as np
W,H=1920,1080
MX,MY=668-960,540-800
def raw(v,push=1):
    tilt,az,d,dx,dy,tz,fov,roll=v
    t=math.radians(tilt);a=math.radians(az);r=math.radians(roll);d*=push
    tg=[MX+dx,MY+dy,tz]
    return dict(eye=[tg[0]+d*math.sin(t)*math.sin(a),tg[1]-d*math.sin(t)*math.cos(a),tg[2]+d*math.cos(t)],target=tg,up=[math.sin(r),math.cos(r),0],fov=fov)
def state(pts):
    ins=[0<=p[0]<=W and 0<=p[1]<=H for p in pts]
    return 'WHOLE' if all(ins) else ('OUT' if not any(ins) else 'CUT')
def box(c,x0,y0,x1,y1,z=0):
    return [him.proj(c,x,y,z) for x in (x0,x1) for y in (y0,y1)]
def check(name,v,frames,R,push=1,quiet=False):
    c=him.cam(raw(v,push)); out=[]
    for f in frames:
        r=R[f]; pts=him.outline(r,c)
        xs=[p[0] for p in pts]; ys=[p[1] for p in pts]
        m=him.proj(c,668,800,34); k=him.proj(c,732.7,825,44); k2=him.proj(c,740.1,825,44)
        top=him.proj(c,668,723,40); 
        mark=state(box(c,640,827,696,838,36)); pr=state(box(c,330,486,730,520)); br=state(box(c,440,534,620,588))
        base=box(c,593,723,763,960,0)
        hw=max(xs)-min(xs)
        out.append('%s f%d: him wide %d (at 960: %d) tall %d top %d bottom %d x %d..%d | mouth (%d,%d) machine north edge y %d | knob (%d,%d) r %d %s | mark %s prompt %s browse %s | base %s x %d..%d y %d..%d'%(name,f,hw,hw/2,max(ys)-min(ys),min(ys),max(ys),min(xs),max(xs),m[0],m[1],top[1],k[0],k[1],abs(k2[0]-k[0]),'MIDDLE' if 640<k[0]<1280 and 360<k[1]<720 else 'ok',mark,pr,br,state(base),min(p[0] for p in base),max(p[0] for p in base),min(p[1] for p in base),max(p[1] for p in base)))
    if not quiet: print('\n'.join(out))
    return out
if __name__=='__main__':
    R=him.rows('/home/user/workspace/scratch/cam6.jsonl')
    for line in open(sys.argv[1]):
        p=line.split()
        if not p or p[0][0]=='#': continue
        check(p[0],[float(x) for x in p[1:9]],[int(x) for x in p[9:]],R)
