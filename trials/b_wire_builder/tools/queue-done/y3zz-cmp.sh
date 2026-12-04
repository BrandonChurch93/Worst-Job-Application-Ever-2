L=/tmp/r10/j18.log
python3 - > /tmp/r10/dgB-compare.txt 2>&1 <<'P'
from PIL import Image
import numpy as np
for f in (3834,3912,4012,4112,4212):
    T=Image.open('/tmp/r10/row-proof-kept/fault-pb1/%06d-T-first-draw.png'%f); S=Image.open('/tmp/fl/sd-dgB-S/f%06d.png'%f); B=Image.open('/tmp/r10/row-proof-kept/fault-pb1/%06d-S-first-draw-black.png'%f)
    x=np.abs(np.asarray(T.convert('RGB')).astype(int)-np.asarray(S.convert('RGB')).astype(int)).max(axis=2); yy,xx=np.nonzero(x>0)
    print('played',f,'T first draw',T.size,T.mode,'S second draw',S.size,S.mode,'differ',len(xx),'box',(int(xx.min()),int(yy.min()),int(xx.max()),int(yy.max())) if len(xx) else None,'largest',int(x.max()),'| black one: mode',B.mode,'extrema',B.getextrema())
for f in (3480,3830):
    T=Image.open('/tmp/fl/sd-pb5-T/f%06d.png'%f).convert('RGB'); S=Image.open('/tmp/fl/sd-pb5-S/f%06d.png'%f).convert('RGB'); S2=Image.open('/tmp/fl/sd-dgB-S/f%06d.png'%f).convert('RGB')
    x=np.abs(np.asarray(T).astype(int)-np.asarray(S).astype(int)).max(axis=2); yy,xx=np.nonzero(x>0)
    y=np.abs(np.asarray(S2).astype(int)-np.asarray(S).astype(int)).max(axis=2)
    out=((yy<8)|(yy>125)).sum()
    print('played',f,'T against S differ',len(xx),'box',(int(xx.min()),int(yy.min()),int(xx.max()),int(yy.max())) if len(xx) else None,'largest',int(x.max()),'at 8 levels or more',int((x>=8).sum()),'outside rows 8..125',int(out),'| S of this draw against S of the diag draw differ',int((y>0).sum()),'largest',int(y.max()))
P
echo "EXIT dgB-compare(S second draw against T first draw on 3834..4212; 3480,3830 T against S) $? $(date -u)" >> $L
