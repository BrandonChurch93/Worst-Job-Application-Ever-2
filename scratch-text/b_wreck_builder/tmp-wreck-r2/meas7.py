# meas7.py DIR: row L end lens. Fixed boxes: sky (0,0)-(359,119); his (0,240)-(265,539); cap (600,318)-(770,392); word (660,340)-(742,372); hull (425,200)-(900,420)
import sys
from PIL import Image
import numpy as np
D=sys.argv[1]
L=lambda f,k: np.asarray(Image.open(f'{D}/f{f}-{k}.png').convert('RGB')).astype(int)
c=lambda d,b,lv: int((d[b[1]:b[3]+1,b[0]:b[2]+1]>=lv).sum())
SKY=(0,0,359,119); HIS=(0,240,265,539); CAP=(600,318,770,392); WORD=(660,340,742,372); HULL=(425,200,900,420)
for f in (11670,11672,11676,11680,11684,11688,11690,11692):
    a=L(f,'t2'); b=L(f,'base'); d=np.abs(a-b).max(2)
    cb=b[CAP[1]:CAP[3]+1,CAP[0]:CAP[2]+1]; ca=a[CAP[1]:CAP[3]+1,CAP[0]:CAP[2]+1]
    og=lambda p:(p[...,0]>=150)&(p[...,1]>=55)&(p[...,1]<=115)&(p[...,2]<=70)
    wb=lambda p:int((p[WORD[1]:WORD[3]+1,WORD[0]:WORD[2]+1].min(2)>=200).sum())
    ww=np.nonzero(b[CAP[1]:CAP[3]+1,CAP[0]:CAP[2]+1].min(2)>=200); 
    print(f'{f}: sky any {c(d,SKY,1)} | his any {c(d,HIS,1)} | cap box any {c(d,CAP,1)} 8+ {c(d,CAP,8)} | word box any {c(d,WORD,1)} | white px in word box with {wb(a)} without {wb(b)}; white in cap box without spans x {ww[1].min()+CAP[0]}-{ww[1].max()+CAP[0]} y {ww[0].min()+CAP[1]}-{ww[0].max()+CAP[1]} | orange px with {int(og(ca).sum())} without {int(og(cb).sum())}, median with {np.median(ca[og(ca)],axis=0).astype(int).tolist()} without {np.median(cb[og(cb)],axis=0).astype(int).tolist()} | hull box 8+ {c(d,HULL,8)} any {c(d,HULL,1)} | whole 8+ {int((d>=8).sum())}')
