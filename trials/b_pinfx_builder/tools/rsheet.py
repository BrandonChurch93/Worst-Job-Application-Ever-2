# the stand at the REVIEW setting: per frame the cut ON beside OFF at film px, and the whole ON at 960. usage: rsheet.py ONDIR OFFDIR frame out [note]
import sys, subprocess, json
import numpy as np
from PIL import Image, ImageDraw
on,off,f,out=sys.argv[1:5]; note=sys.argv[5] if len(sys.argv)>5 else ''
A=Image.open('%s/%s.png'%(on,f)).convert('RGB'); B=Image.open('%s/%s.png'%(off,f)).convert('RGB')
c=json.load(open('%s/%s.json'%(on,f))); bx,by,r=c['ballX'],c['ballY'],c['ballScreenPx']/2
W,H=580,396
x0=int(min(max(bx-W/2,0),1920-W)); y0=int(min(max(by-r-0.62*H,0),1080-H))
a=np.asarray(A,int); b=np.asarray(B,int)
d=np.abs(a-b).max(-1); fire=(d>24)&(a[...,0]>120)&(a[...,0]>a[...,2]+40)
n=max(1,int(fire.sum())); px=a[fire]
pale=((px[:,0]>240)&(px[:,1]>215)&(px[:,2]>120)).sum()*100/n; red=((px[:,0]>150)&(px[:,1]<95)&(px[:,2]<50)).sum()*100/n
yy,xx=np.mgrid[0:1080,0:1920]; face=((xx-bx)**2+(yy-by)**2<(0.6*r)**2)&(b.sum(-1)/3>180)
ch=int(((d>6)&face).sum())
t=subprocess.check_output(['date','-u','+%Y-%m-%d %H:%MZ']).decode().strip()
s=Image.new('RGB',(2*W+6,H+540+46),(20,20,24)); dr=ImageDraw.Draw(s)
s.paste(A.crop((x0,y0,x0+W,y0+H)),(0,46)); s.paste(B.crop((x0,y0,x0+W,y0+H)),(W+6,46))
s.paste(A.resize((960,540),Image.LANCZOS),((2*W+6-960)//2,H+46))
dr.text((6,3),f'FILM FRAME {f} of join cb4be3a6 numbers (tree: fc6145c7 + patch 177c scratch, nothing committed)   REVIEW setting (8 samples of the blur), drawn at 1920x1080   {t}',fill=(255,255,255))
dr.text((6,17),f'top left ON, top right OFF (my meshes hidden, lights stay): cut x {x0}-{x0+W}, y {y0}-{y0+H} at film px, real size | below: the whole frame ON at 960',fill=(255,220,150))
dr.text((6,31),f'MEASURED: fire px {int(fire.sum())}, pale {pale:.1f} and deep red {red:.1f} in 100; arrow face px changed over 6 levels: {ch} of {int(face.sum())}. {note}',fill=(160,230,160))
s.save(out); print(out,s.size,'%.3f MP'%(s.size[0]*s.size[1]/1e6),f'pale {pale:.1f} red {red:.1f} arrow {ch}/{int(face.sum())}')
