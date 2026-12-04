import numpy as np, cv2, sys
d,n0,n1=sys.argv[1],int(sys.argv[2]),int(sys.argv[3])
ext='png'
def ld(n): return cv2.imread(f'{d}/f/{n-n0+1:03d}.{ext}',0)
orb=cv2.ORB_create(6000); bf=cv2.BFMatcher(cv2.NORM_HAMMING,crossCheck=True)
def fit(p1,p2):
    if len(p1)<12: return None
    M,inl=cv2.estimateAffinePartial2D(p1,p2,method=cv2.RANSAC,ransacReprojThreshold=4)
    if M is None: return None
    pts=np.float32([[0,0],[960,0],[0,540],[960,540],[480,270]]); q=pts@M[:,:2].T+M[:,2]
    return float(np.hypot(*(q-pts).T).mean()), int(inl.sum()), inl.ravel().astype(bool)
out=[]
for n in range(n0+1,n1+1):
    a,b=ld(n-1),ld(n)
    k1,d1=orb.detectAndCompute(a,None); k2,d2=orb.detectAndCompute(b,None)
    m=bf.match(d1,d2); p1=np.float32([k1[x.queryIdx].pt for x in m]); p2=np.float32([k2[x.trainIdx].pt for x in m])
    r=fit(p1,p2)
    if not r: out.append(f'{n}:?'); continue
    s=f'{n}:{r[0]:.1f}({r[1]})'
    rest=~r[2]
    r2=fit(p1[rest],p2[rest])
    if r2 and r2[1]>=25: s+=f'|{r2[0]:.1f}({r2[1]})'
    out.append(s)
print(' '.join(out))
