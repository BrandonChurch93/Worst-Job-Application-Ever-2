import sys; sys.path.insert(0,'/tmp')
import numpy as np, json, copy
A=json.load(open('/tmp/rail-now.json')); B=json.load(open('/tmp/rail-s116.json'))
Fs=list(range(6564,6637))
W=lambda p: np.array([p[0]-960,540-p[1],p[2]])
UP=np.array([0,0,1.0])
def proj(c,w):
    e=np.array(c['eye']); f=np.array(c['target'])-e; f=f/np.linalg.norm(f); r=np.cross(f,UP); r/=np.linalg.norm(r); u=np.cross(r,f)
    v=w-e; z=v@f; F=270/np.tan(np.radians(c['fov']/2))
    return np.array([480+F*(v@r)/z, 270-F*(v@u)/z, z])
P=np.array([A[str(f)]['page'][:3] for f in range(6603,6631)]); x,y=P[:,0],P[:,1]
M=np.c_[2*x,2*y,np.ones(len(x))]; s=np.linalg.lstsq(M,x*x+y*y,rcond=None)[0]; cx,cy=s[0],s[1]; R=np.sqrt(s[2]+cx*cx+cy*cy)
ang=np.unwrap(np.arctan2(y-cy,x-cx)); pz=np.polyfit(ang,P[:,2],1)
mid={f:(A[str(f)]['eye'][2]-B[str(f)]['eye'][2])/96 for f in Fs}
def cam(f,sag):
    c=copy.deepcopy(A[str(f)]); c['eye'][2]-=(sag-0.16)*96*mid[f]; return c
def onhelix(f):
    p=A[str(f)]['page']; return abs(np.hypot(p[0]-cx,p[1]-cy)-R)<6
def cross(c,f,rad=61.75,h=34.8,rho=48):
    p=A[str(f)]['page']; bw=W(p); q=proj(c,bw); r=270/np.tan(np.radians(c['fov']/2))*48/q[2]
    a0=np.arctan2(p[1]-cy,p[0]-cx); au=ang[np.argmin(np.abs(np.angle(np.exp(1j*(ang-a0)))))]
    # the turn the ball is on: angle whose height matches
    cand=au+2*np.pi*np.arange(-3,4); au=cand[np.argmin(np.abs(np.polyval(pz,cand)-p[2]))]
    inside=0
    for turn in (-1,1):
        for a in np.radians(np.arange(-150,150,0.5))+au+2*np.pi*turn:
            w=W([cx+(R+rad)*np.cos(a),cy+(R+rad)*np.sin(a),np.polyval(pz,a)-rho+h])
            if w[2]<=bw[2]+20: continue
            pp=proj(c,w)
            if pp[2]<5 or pp[2]>q[2]: continue
            inside+=np.hypot(pp[0]-q[0],pp[1]-q[1])/r<0.85
    return q,r,inside
if __name__=='__main__':
    print('helix R %.1f; on helix frames'%R,[f for f in Fs if onhelix(f)][0],[f for f in Fs if onhelix(f)][-1]); print('mid at 6564, 6600, 6611, 6636: %.3f %.3f %.3f %.3f'%(mid[6564],mid[6600],mid[6611],mid[6636]))
    for sag in (-1.2,-0.6,0.16,0.6,1.0,1.4,1.7,2.0,2.4):
        row={}
        for f in Fs:
            if not onhelix(f): continue
            q,r,inside=cross(cam(f,sag),f); row[f]=(inside,q,r)
        hit=[f for f in row if row[f][0]>0]
        ys=[row[f][1][1] for f in row]; c=cam(6611,sag); v=np.array(c['eye'])-W(A['6611']['page'])
        runs=[]; 
        for f in hit:
            if runs and f==runs[-1][1]+1: runs[-1][1]=f
            else: runs.append([f,f])
        print('sag %5.2f lip over his disc on %s (%d frames), most points %d; lens %.1f deg over his level on 6611; his y %.0f..%.0f; lowest eye z %.0f'%(sag,', '.join('%d..%d'%tuple(r) for r in runs) or 'none',len(hit),max([row[f][0] for f in row]),np.degrees(np.arcsin(v[2]/np.linalg.norm(v))),min(ys),max(ys),min(cam(f,sag)['eye'][2] for f in Fs)))
