# meas8.py DIR [frames...]: row L end lens, with (t2) against without (base) of the same draw.
import sys, os
from PIL import Image
import numpy as np
D=sys.argv[1]
fr=[int(x) for x in sys.argv[2:]] or [11606,11608,11610,11612,11618,11670,11672,11676,11680,11684,11688,11690,11692]
L=lambda f,k: np.asarray(Image.open(f'{D}/f{f}-{k}.png').convert('RGB')).astype(int)
B=dict(sky=(0,0,359,119), his=(0,240,265,539), cap=(560,310,775,395), word=(616,346,704,377), hull=(425,200,900,420), ground=(260,421,959,539), spray=None, lensword=(640,199,714,222), lenswide=(612,192,748,236))
def c(d,b,lv): return int((d[b[1]:b[3]+1,b[0]:b[2]+1]>=lv).sum())
for f in fr:
    if not (os.path.exists(f'{D}/f{f}-t2.png') and os.path.exists(f'{D}/f{f}-base.png')): continue
    a=L(f,'t2'); b=L(f,'base'); d=np.abs(a-b).max(2)
    ys,xs=np.nonzero(d>=8); top=int(ys.min()) if len(ys) else -1
    # of mine by 24 levels at one third (the critic's way): mean over 3x3, then 24
    d3=np.abs(a-b).reshape(180,3,320,3,3).mean((1,3)).max(2); k3=int((d3>=24).sum())
    cols=np.nonzero((d3>=24).any(0))[0]; span=(int(cols.min()),int(cols.max()),len(cols)) if len(cols) else None
    # darker / paler than without, 8+
    lum=lambda p:p.sum(2); dk=int(((d>=8)&(lum(a)<lum(b))).sum()); pl=int(((d>=8)&(lum(a)>lum(b))).sum())
    lw = f" | lens word {c(d,B['lensword'],1)} wide {c(d,B['lenswide'],1)}" if f<=11612 else ''
    print(f"{f}: whole 1+ {int((d>=1).sum())} 8+ {int((d>=8).sum())} (darker {dk}, paler {pl}) top row of 8+ {top} | sky {c(d,B['sky'],1)} | his 1+ {c(d,B['his'],1)} 8+ {c(d,B['his'],8)} | cap 1+ {c(d,B['cap'],1)} 8+ {c(d,B['cap'],8)} | word 1+ {c(d,B['word'],1)} | hull 8+ {c(d,B['hull'],8)} | ground 8+ {c(d,B['ground'],8)} | third by 24: {k3} of 57600, columns {span}{lw}")
    if c(d,B['cap'],1):
        yy,xx=np.nonzero(d[310:396,560:776]>=1); print('   cap px:', [(int(x)+560,int(y)+310,int(d[y+310,x+560])) for y,x in zip(yy[:8],xx[:8])])
for f in fr:
    p=f'{D}/f{f}-again.png'
    if os.path.exists(p):
        a=L(f,'t2'); g=L(f,'again'); print(f"{f} twice: {int((np.abs(a-g).max(2)>=1).sum())} px differ")
