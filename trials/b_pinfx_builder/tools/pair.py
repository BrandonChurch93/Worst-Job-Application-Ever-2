import sys, json, subprocess
from PIL import Image, ImageDraw
import numpy as np
d,out,name=sys.argv[1:4]
t=subprocess.check_output(['date','-u','+%Y-%m-%d %H:%MZ']).decode().strip()
P=Image.open('tmp/sheetP10.png').convert('RGB'); W=300
offs={6608:P.crop((0,50,W,50+W)),6619:P.crop((2*(W+6),50,2*(W+6)+W,50+W))}
s=Image.new('RGB',(4*W+18,W+66),(20,20,24)); dr=ImageDraw.Draw(s); i=0
for f in (6608,6619):
    j=json.load(open(f'{d}/{f}.json')); x,y,r=j['ballX'],j['ballY'],j['ballScreenPx']/2
    R=int(r*1.12); box=(int(x-R),int(y-R),int(x+R),int(y+R))
    on=Image.open(f'{d}/{f}.png').convert('RGB').crop(box).resize((W,W),Image.LANCZOS)
    A=np.asarray(offs[f]).astype(int); B=np.asarray(on).astype(int)
    yy,xx=np.mgrid[0:W,0:W]; rr=np.hypot(xx-W/2,yy-W/2)/(W/2/1.12); ins=rr<1
    dd=np.abs(B-A).max(axis=2); g=(B[...,0]-B[...,2])-(A[...,0]-A[...,2])
    face=ins&(A.min(axis=2)>150)&(A.max(axis=2)-A.min(axis=2)<40)&(rr<0.75)
    mx=np.median(xx[face]); L=face&(xx<=mx); Rr=face&(xx>mx)
    print(f,name,'tile: px over 8',int(((dd>8)&ins).sum()),'over 24',int(((dd>24)&ins).sum()),'| face px',int(face.sum()),'gain of red over blue on his pale face: left %.1f right %.1f'%(g[L].mean(),g[Rr].mean()),'| mean RGB of face ON left',B[L].mean(axis=0).round(0),'right',B[Rr].mean(axis=0).round(0))
    for lab,im in (('LIGHT OFF (tile of sheet P10)',offs[f]),(f'LIGHT ON, {name}',on)):
        s.paste(im,(i*(W+6),66)); dr.text((i*(W+6)+4,50),f'TRIAL FRAME {f} {lab}',fill=(255,255,255)); i+=1
dr.text((6,4),f'THE GLASS LIGHT on the helix, off beside on, {name}, DRAFT setting, the ball cut out of 1920x1080 (shown smaller).  {t}',fill=(255,255,255))
dr.text((6,20),'The OFF tiles are those of sheet P10 (the OFF pictures are deleted); nothing but the light changed between them and ON.',fill=(255,220,150))
s.save(out); print(out,s.size)
