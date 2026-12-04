import json,re,numpy as np
from PIL import Image
from scipy import ndimage as nd
b=json.load(open('/tmp/ballat-d5.json'))
cams={}
for l in open('/tmp/lens-d5.txt'):
    m=re.match(r'(\d+) eye ([-\d.,]+) target ([-\d.,]+) fov ([\d.]+)',l)
    if m: cams[int(m[1])]=dict(eye=np.array(list(map(float,m[2].split(',')))),target=np.array(list(map(float,m[3].split(',')))),fov=float(m[4]))
W=lambda p: np.array([p[0]-960,540-p[1],p[2]])
def proj(c,w,up):
    e=c['eye']; f=c['target']-e; f=f/np.linalg.norm(f); r=np.cross(f,up); r/=np.linalg.norm(r); u=np.cross(r,f)
    v=w-e; z=v@f; F=270/np.tan(np.radians(c['fov']/2))
    return np.array([480+F*(v@r)/z, 270-F*(v@u)/z, z])
P=np.array([b[str(f)]['page'][:3] for f in range(6603,6631)]); x,y=P[:,0],P[:,1]
A=np.c_[2*x,2*y,np.ones(len(x))]; s=np.linalg.lstsq(A,x*x+y*y,rcond=None)[0]; cx,cy=s[0],s[1]; R=np.sqrt(s[2]+cx*cx+cy*cy)
ang=np.unwrap(np.arctan2(y-cy,x-cx)); pz=np.polyfit(ang,P[:,2],1)
if __name__=='__main__':
    print('helix centre %.1f,%.1f R %.1f resid %.2f; z = %.2f*angle + %.2f, resid %.2f'%(cx,cy,R,np.abs(np.hypot(x-cx,y-cy)-R).max(),pz[0],pz[1],np.abs(np.polyval(pz,ang)-P[:,2]).max()))
    for up in ([0,1,0],[0,0,1]):
        for f in (6611,6613):
            q=proj(cams[f],W(b[str(f)]['page']),np.array(up,float)); print('up',up,f,'ball reckoned %.1f,%.1f against %.1f,%.1f'%(q[0],q[1],b[str(f)]['x'],b[str(f)]['y']))
yy,xx=np.mgrid[0:540,0:960]
def body(f):
    m=np.asarray(Image.open('/tmp/d19m/ab-%.2f.png'%((f-4758)/60+0.0001)).convert('RGB')).astype(int)
    c=b[str(f)]; r=np.hypot(xx-c['x'],yy-c['y'])<c['r']*0.98
    a=m[...,0]-m[...,1]; q=m[...,2]-m[...,1]
    return nd.binary_opening((a>30)&(q>30)&r,iterations=1)
UP=np.array([0,0,1.0])
def lip(c,rho,n,rad=61.75,h=34.8,da=np.radians(1)):
    out=[]
    for a in np.arange(-np.pi,np.pi,da)+2*np.pi*n:
        w=W([cx+(R+rad)*np.cos(a),cy+(R+rad)*np.sin(a),np.polyval(pz,a)-rho+h])
        q=proj(c,w,UP)
        if q[2]>5: out.append(q)
    return np.array(out)
def lift(c,ballw,deg):
    # the lens raised by deg about the ball's middle, looking at the same place relative to the ball
    e=c['eye']-ballw; t=c['target']-ballw
    ax=np.cross(e/np.linalg.norm(e),UP); ax/=np.linalg.norm(ax)
    th=np.radians(deg)
    rot=lambda v: v*np.cos(th)+np.cross(ax,v)*np.sin(th)+ax*(ax@v)*(1-np.cos(th))
    return dict(eye=rot(e)+ballw,target=rot(t)+ballw,fov=c['fov'])
