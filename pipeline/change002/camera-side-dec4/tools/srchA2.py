import sys; sys.path.insert(0,'/tmp/k1')
import lensm as L, numpy as np, itertools, math
EYE=(-180,-5,178); FR=[o for o in sorted(L.ROWS) if 8982<=o<=9032 and o==int(o)]
def pill(ps, him_s):
    cov=np.zeros(960,bool); over=0
    for (px,py) in L.PIL:
        pts=[L.seen(ps,(px+dx,py+dy,z)) for dx in (-28,28) for dy in (-28,28) for z in (0,210)]
        if any(p is None for p in pts):
            eye=ps[0]
            if math.hypot(px-eye[0],py-eye[1])<150: return 1.0,1
            continue
        xs=[p[0] for p in pts]; ys=[p[1] for p in pts]; dp=min(p[2] for p in pts)
        if max(xs)<0 or min(xs)>960 or max(ys)<0 or min(ys)>540: continue
        if dp<him_s[2]:
            cov[max(0,int(min(xs))):min(960,int(max(xs))+1)]=True
            if min(xs)-70<him_s[0]<max(xs)+70: over=1
    return cov.mean(),over
def ev(tgt, az, el, tall, fov=46, frames=FR):
    worst_cov=0; eyes=[]; hims=[]
    for o in frames:
        r=L.ROWS[o]; him=np.array(r['him']); ps=L.pose(tgt(him),az,el,tall,fov)
        hs=L.seen(ps,him); es=L.seen(ps,EYE)
        if hs is None or es is None: return None
        c,over=pill(ps,hs)
        if over: return None
        worst_cov=max(worst_cov,c); eyes.append(es); hims.append(hs)
    ex=[e[0] for e in eyes]; ey=[e[1] for e in eyes]; hx=[h[0] for h in hims]; hy=[h[1] for h in hims]
    return dict(cov=round(worst_cov,3), ex=(round(min(ex)),round(max(ex))), ey=(round(min(ey)),round(max(ey))), hx=(round(min(hx)),round(max(hx))), hy=(round(min(hy)),round(max(hy))), edist=round(min(math.hypot(e[0]-h[0],e[1]-h[1]) for e,h in zip(eyes,hims))))
if __name__=='__main__':
    res=[]
    for az,el,tall in itertools.product(range(-175,-90,5),(6,9,12,15,18),(230,250,270,290)):
        r=ev(lambda h:h,az,el,tall)
        if r and r['cov']<=0.06 and 40<r['ex'][0] and r['ex'][1]<920 and 30<r['ey'][0] and r['ey'][1]<510: res.append((az,el,tall,r))
    print('form (i) on arrow:',len(res))
    for x in res[:40]: print(x)
    res=[]
    for az,el,tall,k,bx in itertools.product(range(-175,-90,5),(6,10,14,18),(230,250,270),(0.8,0.85,0.9),(-180,0)):
        r=ev(lambda h:np.array([bx+k*(h[0]-bx), -5+k*(h[1]+5), k*h[2]+(1-k)*120]),az,el,tall)
        if r and r['cov']<=0.06 and 60<r['ex'][0] and r['ex'][1]<900 and 40<r['ey'][0] and r['ey'][1]<500 and r['hx'][0]>150 and r['hy'][1]<420 and r['hy'][0]>120: res.append((az,el,tall,k,bx,r))
    print('form (ii) at boss side, soft:',len(res))
    res.sort(key=lambda x:(x[2],-x[5]['edist']))
    for x in res[:30]: print(x)
