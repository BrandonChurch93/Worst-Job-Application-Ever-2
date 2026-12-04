import sys
from PIL import Image
import numpy as np, scipy.ndimage as nd
tag=sys.argv[1]
L=lambda t,f:np.asarray(Image.open(f'K/{t}-f{f}.png').convert('RGB')).astype(int)
for f in [int(v) for v in sys.argv[4:]]:
    a,b,c=L(sys.argv[1],f),L(sys.argv[2],f),L(sys.argv[3],f); w=c
    # face: the largest orange patch of the picture without the cone. things: the px a wide cut (m4) takes the light off; of them the rim is what lies within 30 px of the face, the limbs are the dark px (under 70 without the cone) of the largest thing left
    orange=(b[...,0]>150)&(b[...,2]<90)&(b[...,0]-b[...,2]>90)
    lab,n=nd.label(orange); face=lab==(1+int(np.argmax(nd.sum(orange,lab,range(1,n+1)))))
    full=nd.binary_fill_holes(face)
    thing=nd.binary_opening(np.abs(a-w).max(2)>6,iterations=1)
    rim=thing&nd.binary_dilation(full,iterations=30)&~nd.binary_dilation(full,iterations=1)
    rest=thing&~nd.binary_dilation(full,iterations=30)
    lab,n=nd.label(rest)
    fig=(lab==(1+int(np.argmax(nd.sum(rest,lab,range(1,n+1)))))) if n else rest
    limbs=fig&(b.max(2)<70)
    print(f'{f}: face px {int(face.sum())}, rim px {int(rim.sum())}, limb px {int(limbs.sum())}')
    for name,x in (('pushed',a),('mend',c),('cone off',b)):
        out=[]
        for nm,m in (('face',face),('rim',rim),('limbs',limbs)):
            if m.sum()==0: out.append(f'{nm} none'); continue
            out.append(f'{nm} {tuple(round(float(v),1) for v in x[m].mean(0))}')
        print(f'   {name:9s}', '; '.join(out))
    for nm,m in (('face',face),('rim',rim),('limbs',limbs)):
        if m.sum(): print(f'   {nm}: px of the mend more than 3 from cone off: {int((np.abs(c-b).max(2)[m]>3).sum())} of {int(m.sum())}; of pushed: {int((np.abs(a-b).max(2)[m]>3).sum())}')
    g=np.abs(c-a).max(2); out=~nd.binary_dilation(rim|fig|full,iterations=3)
    print(f'   outside button and arrow: px where the mend differs from pushed {int(((g>0)&out).sum())} (over 6: {int(((g>6)&out).sum())}), largest {int(g[out].max())}; lit ground kept: px over 6 above cone off, pushed {int((np.abs(a-b).max(2)[out]>6).sum())}, mend {int((np.abs(c-b).max(2)[out]>6).sum())}')
