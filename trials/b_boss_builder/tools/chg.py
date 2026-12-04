import sys, numpy as np
from PIL import Image
d=sys.argv[1]; a=int(sys.argv[2]); b=int(sys.argv[3])
box=None
if len(sys.argv)>4: box=tuple(map(int,sys.argv[4].split(',')))
def load(f,third):
    im=Image.open(f'{d}/f-{f}.png').convert('RGB')
    if box: im=im.crop(box)
    if third: im=im.resize((im.width*2//3, im.height*2//3), Image.BOX)
    return np.asarray(im).astype(int)
out=[]
for f in range(a+2,b+1,2):
    r=[]
    for third in (True,False):
        x=np.abs(load(f,third)-load(f-2,third)).max(axis=2)
        r.append(int((x>=8).sum()))
    out.append(f'{f}:{r[0]}/{r[1]}')
print(' '.join(out))
