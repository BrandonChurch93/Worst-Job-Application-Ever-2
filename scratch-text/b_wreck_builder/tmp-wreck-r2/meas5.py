# meas5.py DIR: for each with/without pair of draw DIR: counts in the sky box, on him, in the word's box, the cap's box, the hull's box
import sys, os
from PIL import Image
import numpy as np
D=sys.argv[1]
L=lambda f,k: np.asarray(Image.open(f'{D}/f{f}-{k}.png').convert('RGB')).astype(int)
def c(d,b,lv): x0,y0,x1,y1=b; return int((d[y0:y1+1,x0:x1+1]>=lv).sum())
SKY=(0,0,359,119); HIM=(20,140,195,430); HULL=(427,150,880,345)
for f in (11608,11610,11612,11670,11672,11676,11680,11684,11688):
    if not (os.path.exists(f'{D}/f{f}-t2.png') and os.path.exists(f'{D}/f{f}-base.png')): continue
    a=L(f,'t2'); b=L(f,'base'); d=np.abs(a-b).max(2)
    # the word: white letters on the orange cap, found on the without picture
    org=(b[...,0]>=150)&(b[...,1]>=55)&(b[...,1]<=110)&(b[...,2]<=60)
    ys,xs=np.nonzero(org); 
    # keep the largest dense block: the cap
    x0,x1=np.percentile(xs,2),np.percentile(xs,98); y0,y1=np.percentile(ys,2),np.percentile(ys,98)
    cap=(int(x0),int(y0),int(x1),int(y1))
    sub=b[cap[1]:cap[3]+1,cap[0]:cap[2]+1]; wh=sub.min(2)>=200; wy,wx=np.nonzero(wh)
    word=(cap[0]+int(wx.min())-3,cap[1]+int(wy.min())-3,cap[0]+int(wx.max())+3,cap[1]+int(wy.max())+3) if wh.any() else cap
    hb=b[HIM[1]:HIM[3]+1,HIM[0]:HIM[2]+1]; hm=(hb.min(2)>=190)|(hb.max(2)<=40); hd=d[HIM[1]:HIM[3]+1,HIM[0]:HIM[2]+1]
    om=np.median(b[org],axis=0).astype(int).tolist(); om2=np.median(a[org],axis=0).astype(int).tolist()
    print(f'{f}: sky {SKY} any level {c(d,SKY,1)}; on him (white or black pixels in {HIM}: {int(hm.sum())}) any level {int((hd[hm]>0).sum())}, 8+ {int((hd[hm]>=8).sum())}; word {word} any {c(d,word,1)}; cap {cap} any {c(d,cap,1)}; cap+30 any {c(d,(cap[0]-30,cap[1]-30,cap[2]+30,cap[3]+30),1)} 8+ {c(d,(cap[0]-30,cap[1]-30,cap[2]+30,cap[3]+30),8)}; hull {HULL} 8+ {c(d,HULL,8)}; whole 8+ {int((d>=8).sum())}; orange without {om} with {om2}; white in word box without {int((b[word[1]:word[3]+1,word[0]:word[2]+1].min(2)>=200).sum())} with {int((a[word[1]:word[3]+1,word[0]:word[2]+1].min(2)>=200).sum())}')
for x,y in (((11672,'t2'),(11672,'t2b')),((11690,'t2'),(11692,'t2')),((11688,'t2'),(11690,'t2'))):
    if os.path.exists(f'{D}/f{x[0]}-{x[1]}.png') and os.path.exists(f'{D}/f{y[0]}-{y[1]}.png'):
        d=np.abs(L(*x)-L(*y)).max(2); print(x,'against',y,': whole any level',int((d>0).sum()),'8+',int((d>=8).sum()),'; hull box 8+',c(d,HULL,8),'; ground box (300,345)-(959,420) 8+',c(d,(300,345,959,420),8))
