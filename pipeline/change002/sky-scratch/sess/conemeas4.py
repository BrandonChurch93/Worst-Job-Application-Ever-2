import sys
from PIL import Image
import numpy as np, scipy.ndimage as nd
P,O,N,Rd=sys.argv[1:5]
L=lambda t,f:np.asarray(Image.open(f'K/{t}-f{f}.png').convert('RGB')).astype(int)
for f in [int(v) for v in sys.argv[5:]]:
    a,b,c,r=L(P,f),L(O,f),L(N,f),L(Rd,f)
    mark=(r[...,0]>200)&(r[...,1]<60)&(r[...,2]<60)
    orange=(b[...,0]>150)&(b[...,2]<90)&(b[...,0]-b[...,2]>90)
    lab,n=nd.label(orange); face=lab==(1+int(np.argmax(nd.sum(orange,lab,range(1,n+1)))))
    full=nd.binary_fill_holes(nd.binary_closing(face,iterations=6))
    ring=nd.binary_dilation(full,iterations=30)&~nd.binary_dilation(full,iterations=2)
    core=nd.binary_erosion(mark,iterations=1)
    rim=core&ring&(b.max(2)>=40)
    limbs=core&(b.max(2)<60)&~rim
    body=core&(b.min(2)>170)&~nd.binary_dilation(full,iterations=30)
    near=nd.binary_dilation(full,iterations=90)&~nd.binary_dilation(mark|full,iterations=4)
    out=~nd.binary_dilation(mark|full,iterations=3)
    print(f'{f}: marked px {int(mark.sum())}; face {int(face.sum())}, rim {int(rim.sum())}, limbs {int(limbs.sum())}, white body {int(body.sum())}, ground within 90 px of the button {int(near.sum())}')
    for name,x in (('pushed',a),('new way',c),('cone off',b)):
        print(f'   {name:9s}', '; '.join(f'{nm} {tuple(round(float(v),1) for v in x[m].mean(0))}' for nm,m in (('face',face),('rim',rim),('limbs',limbs),('body',body),('ground',near)) if m.sum()))
    for nm,m in (('face',face),('rim',rim),('limbs',limbs),('body',body)):
        if m.sum(): print(f'   {nm}: px more than 3 from cone off: pushed {int((np.abs(a-b).max(2)[m]>3).sum())}, new way {int((np.abs(c-b).max(2)[m]>3).sum())} of {int(m.sum())}')
    g=np.abs(c-a).max(2)
    print(f'   outside the marks: px over 6 above cone off, pushed {int((np.abs(a-b).max(2)[out]>6).sum())}, new way {int((np.abs(c-b).max(2)[out]>6).sum())}; px where the new way differs from pushed by over 6: {int(((g>6)&out).sum())}, largest {int(g[out].max())}')
