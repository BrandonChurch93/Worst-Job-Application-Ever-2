import sys
from PIL import Image, ImageDraw
import numpy as np
S='/home/user/workspace/wja-scratch/c8/wreck/s47/'
f=int(sys.argv[1]); A=sys.argv[2]; B=sys.argv[3]
a=np.asarray(Image.open(S+A+'/f%d.png'%f).convert('RGB')).astype(int); b=np.asarray(Image.open(S+B+'/f%d.png'%f).convert('RGB')).astype(int)
d=np.abs(a-b).max(axis=2)
print(f,A,B,'differ',(d>0).sum(),'over 8',(d>8).sum(),'most',d.max())
ys,xs=np.nonzero(d>8)
if len(xs): print('bounds over 8: x',xs.min(),xs.max(),'y',ys.min(),ys.max())
im=Image.fromarray(b.astype('uint8')); m=Image.fromarray(((d>8)*255).astype('uint8'))
ov=Image.new('RGB',im.size,(0,255,255)); out=Image.composite(ov,im,m)
w=Image.new('RGB',(960,1080)); w.paste(im,(0,0)); w.paste(out,(0,540)); w.save('/home/user/workspace/wja-scratch/c8/wreck/tmp/hx/dmap-%d.png'%f)
