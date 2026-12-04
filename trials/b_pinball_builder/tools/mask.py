import sys
from PIL import Image, ImageDraw
import numpy as np
# usage: mask.py OUT base.png now.png x y : left now, right now darkened with red = over 235 here and not in base, yellow = over 235 in both; circle of 30 px
out,b,n,x,y=sys.argv[1:6]; x=float(x); y=float(y)
def L(f):
    a=np.asarray(Image.open(f).convert('RGB')).astype(float); return a,0.2126*a[...,0]+0.7152*a[...,1]+0.0722*a[...,2]
ab,lb=L(b); an,ln=L(n)
m=(an*0.45).astype('uint8'); m[(ln>235)&(lb>235)]=[255,220,0]; m[(ln>235)&(lb<=235)]=[255,0,0]
S=Image.new('RGB',(1440,405))
S.paste(Image.fromarray(an.astype('uint8')).resize((720,405)),(0,0))
im=Image.fromarray(m); d=ImageDraw.Draw(im); d.ellipse([x-30,y-30,x+30,y+30],outline=(0,255,0))
S.paste(im.resize((720,405)),(720,0)); S.save(out)
yy,xx=np.mgrid[0:ln.shape[0],0:ln.shape[1]]; r=np.hypot(xx-x,yy-y)
print('added over 235 beyond 30 px of the strike:',int(((ln>235)&(lb<=235)&(r>30)).sum()),'px; inside 30 px:',int(((ln>235)&(lb<=235)&(r<=30)).sum()))
