# tencount.py: ten frames over the walk, the landing and the press: the tip a4eee659 (blow-sparks hidden) against cb4be3a6, cap (found by colour on cb4's picture, filled) and ring of 7 px
import numpy as np, os
from PIL import Image
from scipy import ndimage as nd
S='/home/user/workspace/wja-scratch/c8/wreck/s47/'
L=lambda p: np.asarray(Image.open(p).convert('RGB')).astype(int)
src={10106:'b13',10230:'b18',10250:'b14',10310:'b14',10370:'b14'}
n8=0; drawn=0
for f in (10075,10106,10140,10180,10230,10250,10310,10345,10370,10376):
    pc=S+(src[f] if f in src else 'rim/cb4')+'/f%d.png'%f; pt=S+'rim/ten/f%d-nosparks-file%d.png'%(f+2525,f)
    if not (os.path.exists(pc) and os.path.exists(pt)): print(f,'not drawn yet'); continue
    cb,b=L(pc),L(pt); r,g,bl=cb[...,0],cb[...,1],cb[...,2]
    m=(r>150)&(r-bl>60)&(r>g)&(g<150); box=np.zeros_like(m); box[250:450,300:820]=True; m&=box
    lab,n=nd.label(m); sz=nd.sum(m,lab,range(1,n+1)); m=nd.binary_fill_holes(lab==(1+int(np.argmax(sz))))
    ring=nd.binary_dilation(m,iterations=7)&~m; ys,xs=np.nonzero(m)
    d=np.abs(cb-b).max(2); yy,xx=np.nonzero((d>=8)&(m|ring)); drawn+=1; n8+=1 if len(yy) else 0
    print('file %d (played %d): cap box x %d-%d y %d-%d, %d px | cap px by 8+: %d, ring px by 8+: %d, largest %d | by 1+: cap %d ring %d | whole frame by 8+: %d %s'%(f,f+2525,xs.min(),xs.max(),ys.min(),ys.max(),int(m.sum()),int(((d>=8)&m).sum()),int(((d>=8)&ring).sum()),int(d[m|ring].max()),int(((d>=1)&m).sum()),int(((d>=1)&ring).sum()),int((d>=8).sum()),sorted(zip(xx.tolist(),yy.tolist()))[:10]))
print('frames drawn on both: %d; frames with cap or ring differing by 8+: %d'%(drawn,n8))
