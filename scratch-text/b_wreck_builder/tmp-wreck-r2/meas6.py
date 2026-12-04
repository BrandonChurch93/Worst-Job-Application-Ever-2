# meas6.py DIRWITH [DIRWITHOUT kindwith kindwithout]: fixed boxes. word/cap boxes per frame
import sys, os
from PIL import Image
import numpy as np
D=sys.argv[1]; D2=sys.argv[2] if len(sys.argv)>2 else D; KW=sys.argv[3] if len(sys.argv)>3 else 't2'; KB=sys.argv[4] if len(sys.argv)>4 else 'base'
L=lambda d,f,k: np.asarray(Image.open(f'{d}/f{f}-{k}.png').convert('RGB')).astype(int)
def c(d,b,lv): x0,y0,x1,y1=b; return int((d[y0:y1+1,x0:x1+1]>=lv).sum())
SKY=(0,0,359,119)
BOX={11608:((640,199,714,222),(622,196,736,232)),11610:((640,200,714,222),(612,192,748,236)),11612:((640,200,714,222),(612,192,748,236))}
for f in (11608,11610,11612,11668,11670,11672,11676,11680,11684,11688):
    if not (os.path.exists(f'{D}/f{f}-{KW}.png') and os.path.exists(f'{D2}/f{f}-{KB}.png')): continue
    a=L(D,f,KW); b=L(D2,f,KB); d=np.abs(a-b).max(2)
    word,cap=BOX.get(f,((600,225,720,285),(560,208,770,305)))
    wb=lambda p: int((p[word[1]:word[3]+1,word[0]:word[2]+1].min(2)>=200).sum())
    cb=b[cap[1]:cap[3]+1,cap[0]:cap[2]+1]; ca=a[cap[1]:cap[3]+1,cap[0]:cap[2]+1]
    org=(cb[...,0]>=150)&(cb[...,1]>=55)&(cb[...,1]<=110)&(cb[...,2]<=60)
    print(f'{f}: sky box {SKY} any level {c(d,SKY,1)}; word box {word} any level {c(d,word,1)}; wider box {cap} any level {c(d,cap,1)}, 8+ {c(d,cap,8)}; white px in word box with {wb(a)} without {wb(b)}; orange median with {np.median(ca[org],axis=0).astype(int).tolist()} without {np.median(cb[org],axis=0).astype(int).tolist()}; whole 8+ {int((d>=8).sum())}')
