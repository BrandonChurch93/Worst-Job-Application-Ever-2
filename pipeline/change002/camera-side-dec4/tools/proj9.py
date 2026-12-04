import math, sys
R=math.pi/180
def pose(at,az,el,tall,fov,drop):
    d=tall/2/math.tan(fov*R/2); ce,se,ca,sa=math.cos(el*R),math.sin(el*R),math.cos(az*R),math.sin(az*R)
    up=(-se*ca,-se*sa,ce); a=(at[0]+up[0]*tall*drop,at[1]+up[1]*tall*drop,at[2]+up[2]*tall*drop)
    eye=(a[0]+ce*ca*d,a[1]+ce*sa*d,a[2]+se*d); return eye,a,up,fov
def proj(p,P):
    eye,a,up,fov=p; f=[a[i]-eye[i] for i in range(3)]; n=math.sqrt(sum(x*x for x in f)); f=[x/n for x in f]
    r=(f[1]*up[2]-f[2]*up[1], f[2]*up[0]-f[0]*up[2], f[0]*up[1]-f[1]*up[0])
    v=[P[i]-eye[i] for i in range(3)]; z=sum(v[i]*f[i] for i in range(3))
    if z<=1: return None
    t=math.tan(fov*R/2); return (sum(v[i]*r[i] for i in range(3))/z/t/(16/9), sum(v[i]*up[i] for i in range(3))/z/t)
def room(x,y,h=0): return (x-960,540-y,h)
def lens(name,x,y,lift,az,el,tall,fov,drop,pts):
    p=pose(room(x,y,6+lift),az,el,tall,fov,drop); e=p[0]
    out=[]
    for lab,P in pts:
        q=proj(p,P); out.append(f"{lab} "+("behind" if q is None else f"({q[0]:+.2f},{q[1]:+.2f}){'' if abs(q[0])<1 and abs(q[1])<1 else ' out'}"))
    print(f"{name}: eye page ({e[0]+960:.0f},{540-e[1]:.0f}) h {e[2]:.0f} | "+"; ".join(out))
PIL=[('plateSW',room(147,410)),('plateSE',room(223,410)),('plateNE',room(223,334)),('bodySW',room(157,400)),('bodySE',room(213,400)),('bodySE300',room(213,400,300)),('bodySW300',room(157,400,300)),('slabNE',room(81,497,20)),('slabSE',room(81,558,20)),('slabNW',room(24,497,20))]
if __name__=='__main__':
    for az in (-180,-188,-195,-170,-160,-150,-140):
        for el,tall in ((12,124),(18,104),(24,104),(30,104)):
            lens(f"az {az} el {el} tall {tall}",195,495,12,az,el,tall,38,0.06,PIL)
