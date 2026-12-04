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
for eye in [(14.67,50.7,0),(14.67,50.7,1),(14.67,50.7,2),(13.0,50.7,0),(11.5,50.7,0),(11.5,50.7,1),(10.0,50.7,0),(10,50.7,1),(9.0,50.7,0),(16.5,49,0),(17.5,46.5,0),(17.5,44.5,0),(17.0,44.0,-1)]:
    print(eye, ' '.join(f"{n}: {cover(eye,h)[0]:.2f} up to {cover(eye,h)[1]:.2f}" for n,h in hes.items()))
