import sys
from PIL import Image
import numpy as np
tag=sys.argv[1]; fr=sys.argv[2] if len(sys.argv)>2 else '10250'
g=np.asarray(Image.open(f'/tmp/p197-{fr}-{tag}.png').convert('RGB')).astype(int)
def sec(name,c,n,r=22):
    l=(n[0]**2+n[1]**2)**.5; n=(n[0]/l,n[1]/l)
    out=[]
    for t in range(-r,r+1):
        x=int(round(c[0]+n[0]*t)); y=int(round(c[1]+n[1]*t)); p=g[y,x]; out.append(f"{t}:{p[0]},{p[1]},{p[2]}")
    print(tag,fr,name,' '.join(out))
sec('west of fork (175,410)',(175,410),(0.291,0.957))
sec('SE of fork (325,415)',(325,415),(0.7,-0.7))
sec('upright (y 300)',(301,300),(1,0))
