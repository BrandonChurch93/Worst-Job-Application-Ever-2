# FINAL pair: on beside off. usage: fpair.py frame x0 y0 x1 y1 bx by br outPrefix [plate x0 y0 x1 y1]
import sys, subprocess
from PIL import Image, ImageDraw
import numpy as np
from scipy import ndimage as nd
f=sys.argv[1]; x0,y0,x1,y1=map(int,sys.argv[2:6]); bx,by,br=map(float,sys.argv[6:9]); outp=sys.argv[9]
pl=list(map(int,sys.argv[10:14])) if len(sys.argv)>13 else None
on=Image.open(f'fin/on_{f}.png').convert('RGB'); off=Image.open(f'fin/off_{f}.png').convert('RGB')
A=np.asarray(on,float); B=np.asarray(off,float)
d=A-B; m=np.abs(d).max(2)
fire=(m>40)&(A[...,0]>150)&(A[...,0]-A[...,2]>60); fire=nd.binary_opening(fire,iterations=1)
dist=nd.distance_transform_edt(~fire)
ys,xs=np.mgrid[0:1080,0:1920]; ball=np.hypot(xs-bx,ys-by)<br*1.02
cut=np.zeros(m.shape,bool); cut[y0:y1,x0:x1]=True
out=(dist>150)
def line(name,mask):
    n=mask.sum(); bad=(m>15)&mask
    if n==0: return name+': no px (the whole cut lies within 150 px of the fire)'
    return '%s: px %d, over 15 levels %d (%.2f in 100), mean diff r %+.1f g %+.1f b %+.1f, largest %d, 99.9th %.0f'%(name,n,bad.sum(),100*bad.sum()/max(n,1),d[mask][:,0].mean(),d[mask][:,1].mean(),d[mask][:,2].mean(),m[mask].max(),np.percentile(m[mask],99.9))
L=[line('whole frame outside 150 px of the fire',out), line('floor cut outside 150 px of the fire, ball left out',out&cut&~ball), line('floor cut, all but fire and ball',cut&~ball&(dist>6))]
if pl:
    pm=np.zeros(m.shape,bool); pm[pl[1]:pl[3],pl[0]:pl[2]]=True
    L.append(line('plate under the ball (x %d-%d, y %d-%d, ball left out)'%(pl[0],pl[2],pl[1],pl[3]),pm&~ball&(dist>6)))
print(f,'fire px',int(fire.sum())); print('\n'.join(L))
t=subprocess.check_output(['date','-u','+%Y-%m-%d %H:%MZ']).decode().strip()
w=x1-x0; h=y1-y0
s=Image.new('RGB',(2*w+6,h+44),(20,20,24)); dr=ImageDraw.Draw(s)
s.paste(on.crop((x0,y0,x1,y1)),(0,44)); s.paste(off.crop((x0,y0,x1,y1)),(w+6,44))
dr.text((6,4),f'film frame {f}  FINAL tier, 1920x1080, cut x {x0}-{x1}, y {y0}-{y1} at film px   ON: my shapes on (patch 176 on fc6145c7, local, not pushed; numbers of join cb4be3a6)',fill=(255,255,255))
dr.text((6,18),f'left ON | right OFF = the same tree and base, my three meshes hidden, no lamp of mine lit   drawn {t}',fill=(255,220,150))
dr.text((6,31),'THE LIGHT IS MISSING on this sheet: no light of the fire on the arrow, the bat or the deck yet; it waits for the pinball helper\'s second lamp (trial). Wisps of smoke left out.',fill=(255,120,120))
s.save(outp+'-cut.png')
s2=Image.new('RGB',(960,2*540+2*18),(20,20,24)); dr=ImageDraw.Draw(s2)
dr.text((6,3),f'film frame {f} FINAL, whole frame at 960: ON (my shapes on)',fill=(255,255,255)); s2.paste(on.resize((960,540),Image.LANCZOS),(0,18))
dr.text((6,540+21),f'film frame {f} FINAL, whole frame at 960: OFF (same base, my three meshes hidden)   {t}',fill=(255,255,255)); s2.paste(off.resize((960,540),Image.LANCZOS),(0,540+36))
s2.save(outp+'-whole.png')
for p in (outp+'-cut.png',outp+'-whole.png'):
    im=Image.open(p); print(p,im.size,'%.3f MP'%(im.size[0]*im.size[1]/1e6))
