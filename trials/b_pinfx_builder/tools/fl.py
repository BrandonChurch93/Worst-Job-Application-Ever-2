import sys
from PIL import Image
import numpy as np
P='/home/user/workspace/pin741/out/work/pinfx/'
f=int(sys.argv[1]); off=sys.argv[2]
R={'left floor':(380,560,480,700),'far left':(150,620,300,700),'top left':(300,150,450,250),'right':(1400,500,1500,650),'low right':(1300,800,1500,900),'mid left':(560,700,640,760)}
def m(n):
    a=np.asarray(Image.open(P+f'{n}/{f}.png').convert('RGB').resize((1920,1080)),float)
    return {k:a[y0:y1,x0:x1].mean((0,1)).round(0) for k,(x0,y0,x1,y1) in R.items()}
o=m(off)
for n in sys.argv[3:]:
    a=m(n); print(n)
    for k in R: print('   %-10s'%k, a[k], 'off', o[k], 'd', (a[k]-o[k]))
