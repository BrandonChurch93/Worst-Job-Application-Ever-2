# rimcount.py PNG [label]: the boss helper's rim-count (cap found by colour on its cb4be3a6 picture, filled, ring 7 px), a picture against that cb4be3a6 picture
import sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
A='/home/user/.perplexity/attachments/4f198fb5293244aab32fb490ca521727/'
L=lambda p: np.asarray(Image.open(p).convert('RGB')).astype(int)
cb=L(A+'cb4be3a6-file10083.png'); b=L(sys.argv[1])
r,g,bl=cb[...,0],cb[...,1],cb[...,2]
m=(r>150)&(r-bl>60)&(r>g); box=np.zeros_like(m); box[300:395,380:585]=True; m&=box
lab,n=nd.label(m); sz=nd.sum(m,lab,range(1,n+1)); m=nd.binary_fill_holes(lab==(1+int(np.argmax(sz))))
ring=nd.binary_dilation(m,iterations=7)&~m
d=np.abs(cb-b).max(axis=2)
seven=[(416,319),(419,319),(420,319),(423,319),(424,318),(424,319),(425,318)]
yy,xx=np.nonzero((d>=8)&(m|ring)); pts=sorted(zip(xx.tolist(),yy.tolist()))
other=[p for p in pts if p not in seven]
print((sys.argv[2] if len(sys.argv)>2 else sys.argv[1])+': cap px by 8+: %d, ring px by 8+: %d, largest on cap and ring %d | of the seven named: %d | others: %d %s'%(int(((d>=8)&m).sum()),int(((d>=8)&ring).sum()),int(d[m|ring].max()),sum(1 for p in seven if d[p[1],p[0]]>=8),len(other),other[:14]))
