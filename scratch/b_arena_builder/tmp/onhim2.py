import sys
from PIL import Image
import numpy as np
out=[]
for f in [int(v) for v in sys.argv[1:]]:
    o=lambda t: np.asarray(Image.open(f'/tmp/s197-{f}-{t}.png').convert('RGB')).astype(int)
    import os; T=os.environ.get('TAG','La'); A,B,C=o(T),o('Lb'),o('Lc')
    mask=np.abs(B-C).max(2)>40
    body=mask&(B.min(2)>170)          # his white body
    dark=mask&(B.max(2)<70)           # his dark limbs
    d=np.abs(A-B).max(2)
    on=mask&(d>12); onb=body&(d>12); ond=dark&(d>12)
    ys,xs=np.nonzero(body) if body.any() else (np.array([0]),np.array([0]))
    fl=(d>40)&(A[...,0]>150)
    fy,fx=np.nonzero(fl)
    print(f,'mask px',mask.sum(),'white body px',body.sum(),'box',xs.min(),ys.min(),xs.max(),ys.max(),'| px of the mask my six layers change by >12:',on.sum(),'on the white body',onb.sum(),'on dark limbs',ond.sum(),'| strongest change on the white body',d[body].max() if body.any() else 0)
    if on.any():
        y2,x2=np.nonzero(on); print('   changed mask px box',x2.min(),y2.min(),x2.max(),y2.max(),'mean change',d[on].mean().round(1),'mean A-B there',(A-B)[on].mean(0).round(1))
    Image.fromarray(np.where(on[...,None],np.array([255,0,255]),A).astype('uint8')).crop((max(0,xs.min()-260),max(0,ys.min()-200),min(1920,xs.max()+260),min(1080,ys.max()+200))).save(f'/tmp/v-onhim-{f}-{T}.png')
