import numpy as np, cv2, sys
d,n0,n1,base=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4])
def ld(n): return cv2.imread(f'{d}/f/{n-base+1:03d}.png',0)
mask=np.full((540,960),255,np.uint8); mask[0:60,0:260]=0; cv2.circle(mask,(480,300),150,0,-1)
orb=cv2.ORB_create(6000); bf=cv2.BFMatcher(cv2.NORM_HAMMING,crossCheck=True)
for n in range(n0+1,n1+1):
    a,b=ld(n-1),ld(n)
    k1,d1=orb.detectAndCompute(a,mask); k2,d2=orb.detectAndCompute(b,mask)
    m=bf.match(d1,d2); p1=np.float32([k1[x.queryIdx].pt for x in m]); p2=np.float32([k2[x.trainIdx].pt for x in m])
    M,inl=cv2.estimateAffinePartial2D(p1,p2,method=cv2.RANSAC,ransacReprojThreshold=4)
    dv=p2-p1; 
    # phase corr on masked-out-centre top band + sides
    fa=a.astype(np.float32); fb=b.astype(np.float32)
    (sx,sy),resp=cv2.phaseCorrelate(fa[60:200,:],fb[60:200,:],cv2.createHanningWindow((960,140),cv2.CV_32F))
    print(n,'orb dx,dy %.1f %.1f scale %.3f inl %d of %d'%(M[0,2]+ (M[0,0]-1)*480+M[0,1]*270, M[1,2]+M[1,0]*480+(M[1,1]-1)*270, np.hypot(M[0,0],M[1,0]), inl.sum(), len(m)),'| phase dx,dy %.1f %.1f resp %.2f'%(sx,sy,resp))
