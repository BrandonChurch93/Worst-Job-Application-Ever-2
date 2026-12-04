import sys
from PIL import Image, ImageDraw
import numpy as np
tag,base=sys.argv[1],sys.argv[2]; frames=[int(x) for x in sys.argv[3].split(',')]
box=(520,280,880,480); Z=3
tiles=[]
for f in frames:
    a=Image.open(f'/tmp/p197-{f}-{tag}.png').convert('RGB')
    try:
        b=Image.open(f'/tmp/p197-{f}-{base}.png').convert('RGB')
        d=np.abs(np.asarray(a).astype(int)-np.asarray(b).astype(int)).max(2); ys,xs=np.nonzero(d>12)
        w=d[300:420,560:800]; h=d[230:540,0:230]; sk=d[0:60,0:300]
        print(f,'diff>12',len(xs),'x',(int(xs.min()),int(xs.max())) if len(xs) else None,'y',(int(ys.min()),int(ys.max())) if len(xs) else None,'| wide word box >0:',int((w>0).sum()),'max',int(w.max()),'| his',int((h>0).sum()),'sky',int((sk>0).sum()))
    except FileNotFoundError: pass
    tiles.append(a.crop(box).resize(((box[2]-box[0])*Z//2,(box[3]-box[1])*Z//2),Image.LANCZOS))
w,h=tiles[0].size; cols=2; rows=(len(tiles)+1)//2
s=Image.new('RGB',(w*cols,h*rows))
for i,t in enumerate(tiles): s.paste(t,((i%cols)*w,(i//cols)*h))
s.save(f'/tmp/p674/look-{tag}.png'); print(s.size)
