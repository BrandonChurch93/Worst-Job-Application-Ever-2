import sys
from PIL import Image
import numpy as np
# face.py file cx cy r : the arrow's face = the pale pixels in the box; prints the 90th percentile and the mean of the top tenth
f,cx,cy,r=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4])
a=np.asarray(Image.open(f).convert('RGB')).astype(int)[cy-r:cy+r,cx-r:cx+r].reshape(-1,3)
sat=a.max(1)-a.min(1); lum=a.mean(1)
m=(sat<45)&(lum>120)
p=a[m]
if len(p)<20: print(f,'few pale pixels',len(p)); sys.exit()
l=p.mean(1); k=l>=np.percentile(l,90)
print(f.split('/')[-1],'pale',len(p),'top tenth mean',p[k].mean(0).round().astype(int).tolist(),'median',np.median(p,0).astype(int).tolist())
