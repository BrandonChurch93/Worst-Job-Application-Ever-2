import sys, numpy as np
from PIL import Image
W=np.array([.2126,.7152,.0722])
def m(path):
    l=np.asarray(Image.open(path).convert('RGB')).astype(float)@W
    fr=l[0:300,680:960]; fl=l[430:540,420:760]; pool=l[330:430,330:560]
    return 'frame mean %.1f p90 %.0f p99 %.0f | flipper mean %.1f p90 %.0f p99 %.0f | floor by him mean %.1f | whole %.1f'%(fr.mean(),*np.percentile(fr,[90,99]),fl.mean(),*np.percentile(fl,[90,99]),pool.mean(),l.mean())
for p in sys.argv[1:]: print(p.split('/')[-2], p[-11:-4], m(p))
