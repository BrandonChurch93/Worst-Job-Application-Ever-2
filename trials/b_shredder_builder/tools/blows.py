import sys
from PIL import Image, ImageDraw
import numpy as np
import sheetH as h
K='keep/e9/frame-%06d-hd-draft.png'
def ref(a):
    r,g,b=a[...,0].astype(int),a[...,1].astype(int),a[...,2].astype(int)
    o=(r>150)&(g>40)&(g<170)&(b<100)&(r-b>90)
    best=None
    for x in range(1100,1160,4):
        ys=np.nonzero(o[:,x])[0]
        if len(ys):
            best=ys.max() if best is None else max(best,ys.max())
    return best
def cell(f,x0=560,x1=1110,up=460,dn=20,w=200):
    im=Image.open(K%f).convert('RGB'); a=np.asarray(im)
    r=ref(a)
    if r is None: r=350
    hh=int((up+dn)*w/(x1-x0))
    c=Image.new('RGB',(x1-x0,up+dn),(0,0,0))
    top=r-up
    src=im.crop((x0,max(0,top),x1,r+dn)); c.paste(src,(0,max(0,-top)))
    c=c.resize((w,hh),Image.LANCZOS); d=ImageDraw.Draw(c)
    sc=w/(x1-x0)
    for k in range(50,up,50):
        y=int((up-k)*sc); d.line((0,y,(w if k%100==0 else 10),y),fill=(255,60,60) if k%100 else (255,60,60))
        if k%100==0: d.text((2,y+1),str(k),font=h.F(8),fill=(255,60,60))
    return c,r
if __name__=='__main__':
    rows=[[2796,2798,2800,2801,2802,2803,2806],[2829,2830,2832,2833,2835,2838,2848],[2864,2866,2867,2868,2870,2874,2884]]
    o=Image.new('RGB',(1400,3*190))
    for j,row in enumerate(rows):
        for i,f in enumerate(row):
            c,r=cell(f); o.paste(c,(i*200,j*190)); print(f,r,c.size)
    o.save('blows_try.png')
