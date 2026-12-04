# usage: boxes960.py TAGA TAGB FRAME... : px that differ in the wiring helper's two boxes at 960
import sys
from PIL import Image
import numpy as np
A,B=sys.argv[1:3]
for f in sys.argv[3:]:
    a=np.asarray(Image.open(f'/tmp/p197-{f}-{A}.png').convert('RGB')).astype(int); b=np.asarray(Image.open(f'/tmp/p197-{f}-{B}.png').convert('RGB')).astype(int)
    d=np.abs(a-b).max(axis=2); bb=d[344:419,566:753]; wb=d[76:121,545:781]
    print(f, A,'vs',B,': button box (x 566 to 752, y 344 to 418; %d px)'%bb.size, int((bb>0).sum()),'px, largest',int(bb.max()),'; words box (x 545 to 780, y 76 to 120; %d px)'%wb.size, int((wb>0).sum()),'px, largest',int(wb.max()),'; whole frame',int((d>0).sum()),'px')
