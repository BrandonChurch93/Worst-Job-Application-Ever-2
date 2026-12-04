# the slow run, every frame: the cut ON at half film px. usage: st8.py ONDIR out "note" f1..f8
import sys, subprocess, json
import numpy as np
from PIL import Image, ImageDraw
on,out,note=sys.argv[1:4]; fs=sys.argv[4:]
W,H=360,372
t=subprocess.check_output(['date','-u','+%Y-%m-%d %H:%MZ']).decode().strip()
s=Image.new('RGB',(4*W+18,2*H+6+32),(20,20,24)); dr=ImageDraw.Draw(s)
for i,f in enumerate(fs):
    A=Image.open('%s/%s.png'%(on,f)).convert('RGB').resize((960,540),Image.LANCZOS); c=json.load(open('%s/%s.json'%(on,f))); bx,by,r=c['ballX']/2,c['ballY']/2,c['ballScreenPx']/4
    a=np.asarray(A,int); yy,xx=np.mgrid[0:540,0:960]
    d=np.hypot(xx-bx,yy-by); m=(d<3.6*r)&(d>r)&(a[...,0]>200)&(a[...,0]-a[...,2]>120)&(a[...,1]<190)
    cx,cy=(xx[m].mean(),yy[m].mean()) if m.sum()>50 else (bx,by)
    mx,my=(bx+cx)/2,(by+cy)/2
    x0=int(min(max(mx-W/2,bx+r+6-W),bx-r-6)); y0=int(min(max(my-H/2,by+r+6-H),by-r-6))
    x0=min(max(x0,0),960-W); y0=min(max(y0,0),540-H)
    ox,oy=(i%4)*(W+6),32+(i//4)*(H+6)
    s.paste(A.crop((x0,y0,x0+W,y0+H)),(ox,oy))
    lab=f'TRIAL FRAME {f} ON  x {x0}-{x0+W}, y {y0}-{y0+H} at 960'
    dr.rectangle((ox+3,oy+3,ox+9+6*len(lab),oy+17),fill=(0,0,0)); dr.text((ox+6,oy+4),lab,fill=(255,255,255))
dr.text((6,3),f'THE SLOW RUN on the pinball helper\'s draft 17 lens, every frame, DRAFT setting, drawn at 1920x1080, the cut ON at half film px.   {t}',fill=(255,255,255))
dr.text((6,17),note,fill=(255,220,150))
s.save(out); print(out,s.size,'%.3f MP'%(s.size[0]*s.size[1]/1e6))
