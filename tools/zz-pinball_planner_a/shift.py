import numpy as np, cv2, sys
def tf(a,b):
    orb=cv2.ORB_create(4000); bf=cv2.BFMatcher(cv2.NORM_HAMMING,crossCheck=True)
    k1,d1=orb.detectAndCompute(a,None); k2,d2=orb.detectAndCompute(b,None)
    if d1 is None or d2 is None: return None
    m=bf.match(d1,d2)
    if len(m)<20: return None
    p1=np.float32([k1[x.queryIdx].pt for x in m]); p2=np.float32([k2[x.trainIdx].pt for x in m])
    M,inl=cv2.estimateAffinePartial2D(p1,p2,method=cv2.RANSAC,ransacReprojThreshold=3)
    if M is None: return None
    s=np.hypot(M[0,0],M[1,0]); pts=np.float32([[0,0],[960,0],[0,540],[960,540],[480,270]]); q=pts@M[:,:2].T+M[:,2]
    return float(s),float(np.hypot(*(q-pts).T).mean()),int(inl.sum())
d,n0,n1=sys.argv[1],int(sys.argv[2]),int(sys.argv[3])
L={n:cv2.imread(f'{d}/f/{n-n0+1:03d}.png',0) for n in range(n0,n1+1)}
out=[]; sc=1.0
for n in range(n0+1,n1+1):
    r=tf(L[n-1],L[n]); 
    out.append(f'{n}:{r[1]:.1f}/{(r[0]-1)*100:+.1f}' if r else f'{n}:?')
print(d,'background shift px a frame / scale change in hundredths:'); print(' '.join(out))
