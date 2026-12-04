import sys, numpy as np
from PIL import Image
from scipy import ndimage as ni
BOX={'far plates':(520,640,250,330),'machine plates':(300,560,70,420),'near gun':(0,260,280,540),'far gun':(0,70,90,330)}
def A(t,f): return np.asarray(Image.open(f'K/{t}-f{f}.png').convert('RGB')).astype(float)
w,n=sys.argv[1],sys.argv[2]
for f in sys.argv[3:]:
    lift=(A(w,f)-A(n,f)).mean(2)>8
    opened=ni.binary_opening(lift,structure=np.ones((9,9),bool))
    out=[]
    for name,(x0,x1,y0,y1) in BOX.items():
        b=lift[y0:y1,x0:x1]; o=opened[y0:y1,x0:x1]
        out.append(f'{name} {100*o.sum()/b.size:.1f} (lifted {100*b.sum()/b.size:.1f})')
    print(f, ' | '.join(out))
