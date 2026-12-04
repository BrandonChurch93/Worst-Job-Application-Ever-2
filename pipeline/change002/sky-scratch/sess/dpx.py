import sys, numpy as np
from PIL import Image
def d(a,b):
    A=np.asarray(Image.open(f'K/{a}.png').convert('RGB')).astype(int); B=np.asarray(Image.open(f'K/{b}.png').convert('RGB')).astype(int)
    m=np.abs(A-B).max(axis=2); n=int((m>0).sum())
    if n==0: return '0 px'
    ys,xs=np.nonzero(m)
    return f'{n} px, over 8: {int((m>8).sum())}, worst {int(m.max())}, x {xs.min()}..{xs.max()}, y {ys.min()}..{ys.max()}'
for i in range(1,len(sys.argv),3): print(sys.argv[i], d(sys.argv[i+1],sys.argv[i+2]))
