# usage: plumeq.py TAG FRAME : the two plumes east of the button against the join: tone over bed and over pale floor, width by height, glow count, boxes
import sys
from PIL import Image
import numpy as np
T,F=sys.argv[1],sys.argv[2]
J=np.asarray(Image.open(f'/tmp/p197-{F}-Jp.png').convert('RGB')).astype(int); A=np.asarray(Image.open(f'/tmp/p197-{F}-{T}.png').convert('RGB')).astype(int)
lj=J.mean(axis=2); la=A.mean(axis=2); d=la-lj; ch=np.abs(A-J).max(axis=2)>8
for name,(y0,y1) in (('NE plume (rows 100 to 300)',(100,300)),('SE plume (rows 300 to 480)',(300,480))):
    m=np.zeros(ch.shape,bool); m[y0:y1,760:960]=True; m&=ch
    bed=m&(lj<70); pale=m&(lj>170)
    s=f"{F} {T} {name}: changed over 8 levels {int(m.sum())} px"
    if bed.sum()>20: s+=f"; over the bed (join under 70) {int(bed.sum())} px: lighter by mean {d[bed].mean():.0f}, strands (p90) {np.percentile(d[bed],90):.0f}, most {d[bed].max():.0f}; its level mean {la[bed].mean():.0f}, p90 {np.percentile(la[bed],90):.0f}"
    if pale.sum()>20: s+=f"; over pale floor (join over 170) {int(pale.sum())} px: darker by mean {-d[pale].mean():.0f}, strands (p90) {np.percentile(-d[pale],90):.0f}, most {(-d[pale]).max():.0f}; its level mean {la[pale].mean():.0f}"
    print(s)
    ws=[]; 
    for y in range(y1-10,y0-1,-20):
        r=m[y:y+10]; xs=np.where(r.any(axis=0))[0]; ws.append(int(xs.max()-xs.min()+1) if len(xs) else 0)
    print(f"   width (px across the changed px) per 20 px of height from the root up: {ws}; top row {int(np.where(m.any(axis=1))[0].min()) if m.any() else '-'}; x {int(np.where(m.any(axis=0))[0].min()) if m.any() else '-'} to {int(np.where(m.any(axis=0))[0].max()) if m.any() else '-'}")
r,g,b=J[...,0],J[...,1],J[...,2]; hj=(r>200)&(r>1.8*b)&(g<190); r,g,b=A[...,0],A[...,1],A[...,2]; ha=(r>200)&(r>1.8*b)&(g<190)
print(f"{F} {T}: bright crack px right of x 760 (R over 200, R over 1.8 B): join {int(hj[:,760:].sum())}, try {int(ha[:,760:].sum())} ({100*ha[:,760:].sum()/max(1,hj[:,760:].sum()):.0f} per cent)")
dd=np.abs(A-J).max(axis=2)
print(f"{F} {T}: button box {int((dd[344:419,566:753]>0).sum())} px, words box {int((dd[76:121,545:781]>0).sum())} px; changed px nearest the words box: {int((ch[36:161,505:821]).sum())} within 40 px of it; nearest the button box within 60 px: {int((ch[284:479,506:813]).sum())}; whole frame over 8 levels {int(ch.sum())}, left of x 700: {int(ch[:,:700].sum())}")
