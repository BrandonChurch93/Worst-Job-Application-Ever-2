import math, sys
U=70/19
OUT=[(0,0),(0,16.2),(3.9,12.6),(6.9,19),(9.6,17.8),(6.7,11.6),(11.8,11.6)]
OUT=[(x*U,y*U) for x,y in OUT]
C=(18,32)
def poly(cx,cy,spin,k):
    c,s=math.cos(spin),math.sin(spin)
    return [(cx+((x-C[0])*c-(y-C[1])*s)*k, cy+((x-C[0])*s+(y-C[1])*c)*k) for x,y in OUT]
def dense(P,n=40):
    o=[]
    for i in range(len(P)):
        a=P[i]; b=P[(i+1)%len(P)]
        for j in range(n): o.append((a[0]+(b[0]-a[0])*j/n, a[1]+(b[1]-a[1])*j/n))
    return o
def drect(p,r):
    dx=max(r[0]-p[0],0,p[0]-r[2]); dy=max(r[1]-p[1],0,p[1]-r[3])
    return math.hypot(dx,dy) if (dx or dy) else -min(p[0]-r[0],r[2]-p[0],p[1]-r[1],r[3]-p[1])
PL=(185-38,372-38,185+38,372+38); BD=(185-28,372-28,185+28,372+28)
L1=[[598,438],[540,420],[450,390],[385,360],[300,338],[240,318],[170,311],[90,320],[30,330],[0,326]]
def dseg(p,a,b):
    vx,vy=b[0]-a[0],b[1]-a[1]; t=max(0,min(1,((p[0]-a[0])*vx+(p[1]-a[1])*vy)/(vx*vx+vy*vy)))
    return math.hypot(p[0]-a[0]-t*vx,p[1]-a[1]-t*vy)
def dline(p): return min(dseg(p,L1[i],L1[i+1]) for i in range(len(L1)-1))
def rep(cx,cy,spin,k):
    D=dense(poly(cx,cy,spin,k))
    return min(drect(p,PL) for p in D), min(drect(p,BD) for p in D), min(dline(p) for p in D), min(372-p[0] for p in D), min(p[1] for p in D)
if __name__=='__main__':
    print('place spin scale | to plate, to body, to seam o.l1 middle, to pane line x 372, least y')
    for (cx,cy,sp) in [(256,384,-0.7),(286,384,-0.7),(296,384,-0.7),(306,392,-0.7),(300,400,-0.7),(256,444,-0.7),(280,430,-0.7),(290,420,-0.7),(256,384,-2.36),(256,384,2.0),(256,384,0.9)]:
        for k in (1.35,1.08):
            r=rep(cx,cy,sp,k); print((cx,cy),sp,k,'|',' '.join('%.1f'%v for v in r))
    P=poly(256,384,-0.7,1.35); print('tip at 1.35',P[0]); print('tip at 1',poly(256,384,-0.7,1)[0])
