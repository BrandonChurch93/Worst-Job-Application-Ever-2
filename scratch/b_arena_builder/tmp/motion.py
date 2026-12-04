import sys
from PIL import Image
import numpy as np
tag=sys.argv[1]; fs=[int(x) for x in sys.argv[2:]]
L=lambda f: np.asarray(Image.open(f'/tmp/p197-{f}-{tag}.png').convert('RGB')).astype(int)
for a,b in zip(fs,fs[1:]):
    d=np.abs(L(a)-L(b)).max(axis=2)
    print(tag,a,b,'px over 24 levels: upright (x 250:320,y 100:370)',int((d[100:370,250:320]>24).sum()),' SE arm (x 290:460,y 370:540)',int((d[370:540,290:460]>24).sum()),' top tube (y 40:100)',int((d[40:100,150:560]>24).sum()),' spot (296,334)',Image.open(f'/tmp/p197-{b}-{tag}.png').convert('RGB').getpixel((296,334)))
