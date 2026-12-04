import numpy as np, sys
a=np.array([13.95,43.3]); b=np.array([13.95,44.8]); c=np.array([12.65,45.2])
FL=-3.0; H=0.48
def inside(p):
    def s(p,q,r): return (p[0]-r[0])*(q[1]-r[1])-(q[0]-r[0])*(p[1]-r[1])
    d1=s(p,a,b); d2=s(p,b,c); d3=s(p,c,a)
    return not((min(d1,d2,d3)<0) and (max(d1,d2,d3)>0))
def cover(eye, he):
    eye=np.array(eye,float); C=np.array([he[0],he[1],FL+0.5])
    f=C-eye; D=np.linalg.norm(f); f/=D
    r=np.cross(f,[0,0,1.0]); r/=np.linalg.norm(r); u=np.cross(r,f)
    tot=0; cov=0; top=-1
    for iy in np.linspace(-0.49,0.49,41):
        for ix in np.linspace(-0.49,0.49,41):
            if ix*ix+iy*iy>0.49**2: continue
            tot+=1
            P=C+r*ix+u*iy
            d=P-eye
            hit=False
            for t in np.linspace(0.75,0.995,120):
                Q=eye+d*t
                if FL<=Q[2]<=FL+H and inside(Q[:2]): hit=True; break
            if hit:
                cov+=1; top=max(top,iy)
    return cov/tot, (top+0.5)
hes={506:(12.60,43.79),507:(12.81,43.97),508:(12.39,43.96)}

for z in [0,0.5,1,1.5]:
    for x in [14.67,13.8,13.0,12.2,11.5]:
        cc,t=cover((x,50.7,z),hes[507]); c6,_=cover((x,50.7,z),hes[506]); c8,_=cover((x,50.7,z),hes[508])
        print(f"eye x {x} z {z}: 507 covered {cc:.2f} up to {t:.2f} | 506 {c6:.2f} 508 {c8:.2f}")
