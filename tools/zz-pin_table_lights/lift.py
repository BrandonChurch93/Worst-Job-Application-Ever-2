import sys, numpy as np
from PIL import Image
L=lambda d,n: np.asarray(Image.open('%s/f%06d.png'%(d,3516+n)).convert('RGB')).astype(float)
R=range(556,569)
a,b=sys.argv[1],sys.argv[2]
ma=[L(a,n).mean() for n in R]; mb=[L(b,n).mean() for n in R]
print('with ',' '.join('%.1f'%x for x in ma)); print('ref  ',' '.join('%.1f'%x for x in mb))
D=[x-y for x,y in zip(ma,mb)]; print('own  ',' '.join('%.1f'%x for x in D))
st=[y-x for x,y in zip(D,D[1:])]; print('steps',' '.join('%.1f'%x for x in st),' whole %.1f max step %.1f share %.2f'%(max(D),max(st),max(st)/max(D)))
