import sys; sys.path.insert(0,'/tmp')
import numpy as np, re, json
from railreck import W, proj, UP, cx, cy, R, pz, ang, b, lift
def cams(path):
    out={}
    for l in open(path):
        m=re.match(r'(\d+) eye ([-\d.,]+) target ([-\d.,]+) fov ([\d.]+)',l)
        if m: out[int(m[1])]=dict(eye=np.array(list(map(float,m[2].split(',')))),target=np.array(list(map(float,m[3].split(',')))),fov=float(m[4]))
    return out
def cross(c,f,rad=61.75,h=34.8,rho=48):
    bw=W(b[str(f)]['page']); q=proj(c,bw,UP); r=270/np.tan(np.radians(c['fov']/2))*48/q[2]
    a0=np.arctan2(b[str(f)]['page'][1]-cy,b[str(f)]['page'][0]-cx)
    k=np.argmin(np.abs(np.angle(np.exp(1j*(ang-a0))))); au=ang[k]
    n=0; near=1e9; inside=0
    for turn in (-1,1):
        for a in np.radians(np.arange(-150,150,0.5))+au+2*np.pi*turn:
            w=W([cx+(R+rad)*np.cos(a),cy+(R+rad)*np.sin(a),np.polyval(pz,a)-rho+h])
            if w[2]<=bw[2]+20: continue
            p=proj(c,w,UP)
            if p[2]<5 or p[2]>q[2]: continue
            d=np.hypot(p[0]-q[0],p[1]-q[1])/r; near=min(near,d); inside+=d<0.85
    return q,r,near,inside
if __name__=='__main__':
    C=cams(sys.argv[1])
    for f in range(6603,6624):
        if f in C and str(f) in b:
            q,r,near,inside=cross(C[f],f)
            line='%d ball %.0f,%.0f r %.0f lip nearest %.2f of his radius from his middle, %d lip points over his disc'%(f,q[0],q[1],r,near,inside)
            if len(sys.argv)>2:
                for d in (3,4.5,6,7.5,9):
                    line+=' | sink %.1f: %d'%(d,cross(lift(C[f],W(b[str(f)]['page']),-d),f)[3])
            print(line)
