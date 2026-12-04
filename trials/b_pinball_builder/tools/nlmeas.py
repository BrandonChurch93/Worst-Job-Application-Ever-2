import sys,glob,numpy as np
from PIL import Image
from scipy import ndimage as nd
def meas(p):
    A=np.asarray(Image.open(p).convert('RGB')).astype(int); L=A.mean(axis=2)
    dark=L<75; lab,n=nd.label(dark)
    if n==0: return None
    sz=nd.sum(dark,lab,range(1,n+1)); k=int(np.argmax(sz))+1
    ys,xs=np.where(lab==k); x0,x1,y0,y1=xs.min(),xs.max(),ys.min(),ys.max()
    filled=nd.binary_fill_holes(lab==k)
    pale=filled&(L>150)
    lb,m=nd.label(pale)
    if m==0: return (x1-x0+1,0,0)
    s2=nd.sum(pale,lb,range(1,m+1)); j=int(np.argmax(s2))+1
    py,px=np.where(lb==j); P=np.stack([px,py],1).astype(float); c=P.mean(0)
    u,s,vt=np.linalg.svd(P-c,full_matrices=False); t=(P-c)@vt[0]; w=(P-c)@vt[1]
    return (x1-x0+1, t.max()-t.min()+1, w.max()-w.min()+1, len(P))
if __name__=='__main__':
    for p in sorted(glob.glob(sys.argv[1]+'/ab-*.png')):
        s=float(p.split('ab-')[1][:-4]); f=round((s-0.0001)*60+4758)
        r=meas(p); print(f, 'dish %d px wide, arrow long %.0f across %.0f, %d px'%r if r and len(r)==4 else r)
