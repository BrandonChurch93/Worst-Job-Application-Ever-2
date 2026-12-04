import sys
from PIL import Image
import numpy as np
S='/home/user/workspace/wja-scratch/c8/wreck/s47'
L=lambda d,f,n='p': np.asarray(Image.open(f'{S}/{d}/f{f}-{n}.png').convert('RGB')).astype(int)
def cnt(d,b=None,lv=1):
    if b: x0,y0,x1,y1=b; d=d[y0:y1+1,x0:x1+1]
    return int((d>=lv).sum())
SKY=(0,0,359,119)
print('one frame drawn twice the same way: 11608 with against with again:',cnt(np.abs(L('f674p1',11608)-L('f674p1',11608,'again')).max(2)),'pixels at any level, whole picture; without against without again:',cnt(np.abs(L('f674p0',11608)-L('f674p0',11608,'again')).max(2)))
WORD={11608:(640,199,714,222)}
for f in (11608,11668,11670,11672,11676,11688):
    a=L('f674p1',f); b=L('f674p0',f); d=np.abs(a-b).max(2); w=WORD.get(f,(616,235,705,272))
    wh=lambda p: int((p[w[1]:w[3]+1,w[0]:w[2]+1].min(2)>=200).sum())
    print(f,'word box',w,': any level',cnt(d,w),', 8+',cnt(d,w,8),'; white pixels in it with',wh(a),'without',wh(b),'; sky box',SKY,'any level',cnt(d,SKY),'; his box (20,140)-(195,430) 8+',cnt(d,(20,140,195,430),8),'; whole 8+',cnt(d,None,8))
for f in (12420,12500,12700,12894):
    a=L('f674p1',f); b=L('f674p0',f); d=np.abs(a-b).max(2)
    ys,xs=np.nonzero(d>0)
    print(f,'whole picture: any level',cnt(d),', 8+',cnt(d,None,8),', largest level',int(d.max()), ('box x %d-%d y %d-%d'%(xs.min(),xs.max(),ys.min(),ys.max())) if len(xs) else '')
