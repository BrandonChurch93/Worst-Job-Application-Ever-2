import numpy as np, sys
from PIL import Image
names=['none','fight-fx','finish-quake','arena-ground','arena-wounds','arena-lava','beyond','arena-wreck','stand']
A,B,f=sys.argv[1],sys.argv[2],sys.argv[3]
for i,n in enumerate(names):
    try:
        a=np.asarray(Image.open('%s/f%06d-%d.png'%(A,int(f),i)).convert('RGB')).astype(int); b=np.asarray(Image.open('%s/f%06d-%d.png'%(B,int(f),i)).convert('RGB')).astype(int)
    except Exception as e: print(n,'MISSING'); continue
    d=np.abs(a-b).max(axis=2)
    print('%-13s hidden on both sides: px any %7d, at 8+ %6d, at 24+ %6d; button box at 8+ %5d; words box at 8+ %5d'%(n,(d>0).sum(),(d>=8).sum(),(d>=24).sum(),(d[344:419,566:753]>=8).sum(),(d[76:121,545:781]>=8).sum()))
