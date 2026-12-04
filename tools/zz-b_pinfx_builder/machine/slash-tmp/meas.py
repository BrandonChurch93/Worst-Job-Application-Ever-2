import sys
from PIL import Image, ImageChops, ImageStat
import numpy as np
C={4026:((485,202),(560,232)),4027:((450,194),(545,229))}
def lum(p): return np.asarray(Image.open(p).convert('L'),dtype=float)
def disc(a,c,r):
    y,x=np.ogrid[:a.shape[0],:a.shape[1]]; return a[(x-c[0])**2+(y-c[1])**2<=r*r]
def marks(p,f):
    a=lum(p); s,h=C[f]
    st=disc(a,s,34).mean(); g=np.sort(disc(a,h,40)); arrow=g[:len(g)//10].mean()
    # the flash between the balls: on the line from steel to him, where their rims meet
    mx=(s[0]+h[0])//2; my=(s[1]+h[1])//2
    fl=a[my-8:my+9,mx-8:mx+9].mean()
    return st,arrow,fl
if __name__=='__main__':
    for f in (4026,4027):
        for d in sys.argv[1:]:
            p=f'tmp/{d}/f00{f}.png'
            try: print(f,d,'steel %.0f arrow-outline %.0f flash %.0f'%marks(p,f))
            except FileNotFoundError: print(f,d,'none')
