# the between test: an odd played frame of one set against the two even neighbours of the other set.
# px counted: where the odd picture lies outside [min, max] of the two neighbours by more than K levels (any channel)
import sys, os, numpy as np
from PIL import Image
from scipy import ndimage as ni
S='/tmp/slice-12226/frames/f-%05d.png'; T='/tmp/slice-12196/frames/f-%05d.png'
L=lambda p: np.asarray(Image.open(p).convert('RGB')).astype(int)
def out(odd,a,b):
    lo=np.minimum(a,b); hi=np.maximum(a,b); return np.maximum(np.maximum(lo-odd,odd-hi),0).max(axis=2)
def capbox(b):
    R,G,B=b[...,0],b[...,1],b[...,2]; cap=(R>200)&(G>80)&(G<140)&(B<60); lab,k=ni.label(cap); j=1+int(np.argmax(ni.sum(cap,lab,range(1,k+1)))); ys,xs=np.nonzero(lab==j); return xs.min(),xs.max(),ys.min(),ys.max(),(lab==j)
def white(b,box):
    x0,x1,y0,y1=box; m=(b.min(axis=2)>225); m[76:121,545:781]=False; lab,k=ni.label(m); best=None
    for j in range(1,k+1):
        ys,xs=np.nonzero(lab==j); n=len(ys)
        if 250<n<2500 and (xs.max()-xs.min())<90 and (ys.max()-ys.min())<70:
            c=(xs.mean(),ys.mean())
            if best is None or n>best[0]: best=(n,lab==j,c)
    return best
def line(tag,odd,a,b,K=(0,2,8,24)):
    o=out(odd,a,b); x0,x1,y0,y1,capm=capbox(odd); s=[tag]
    for nm,reg in (('cap box',o[y0:y1+1,x0:x1+1]),('with ring',o[y0-10:y1+11,x0-10:x1+11]),('words box',o[76:121,545:781]),('whole',o)):
        s.append(nm+' '+'/'.join(str(int((reg>k).sum())) for k in K)+' largest %d'%reg.max())
    print(' | '.join(s))
    return o,(x0,x1,y0,y1)
if __name__=='__main__':
    print('px outside the two neighbours by more than 0/2/8/24 levels')
    for n in (12611,12621,12631,12651,12701,12721):
        line('rehearsal %d between rehearsal %d and %d:'%(n,n-1,n+1), (L(T%(n-1))+L(T%(n+1)))//2 if False else L(T%(n+1)), L(T%(n-1)), L(T%(n+3))) if False else None
    # same set, to learn the test's own floor: even frame n between n-2 and n+2
    for n in (12610,12620,12650,12700,12720):
        line('FLOOR rehearsal %d between rehearsal %d and %d:'%(n,n-2,n+2),L(T%n),L(T%(n-2)),L(T%(n+2)))
        line('CROSS rehearsal %d between session %d and %d:'%(n,n-2,n+2),L(T%n),L(S%(n-2)),L(S%(n+2)))
    for n in (12763,12775,12835,12895):
        p='/tmp/p197-%d-TIP0.png'%n
        if os.path.exists(S%(n+1)) and os.path.exists(S%(n+3)): line('TIP %d between session %d and %d:'%(n,n-1,n+1),L(p),L(S%(n-1)),L(S%(n+1)))
