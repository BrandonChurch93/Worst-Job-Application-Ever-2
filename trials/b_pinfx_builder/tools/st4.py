# the stand at REVIEW: four cuts ON at film px on one sheet. usage: st4.py ONDIR out "tree note" f1 f2 f3 f4
import sys, subprocess, json
from PIL import Image, ImageDraw
on,out,note=sys.argv[1:4]; fs=sys.argv[4:]
W,H=720,372
t=subprocess.check_output(['date','-u','+%Y-%m-%d %H:%MZ']).decode().strip()
s=Image.new('RGB',(2*W+6,2*H+6+32),(20,20,24)); dr=ImageDraw.Draw(s)
for i,f in enumerate(fs):
    A=Image.open('%s/%s.png'%(on,f)).convert('RGB'); c=json.load(open('%s/%s.json'%(on,f))); bx,by,r=c['ballX'],c['ballY'],c['ballScreenPx']/2
    x0=int(min(max(bx-W/2,0),1920-W)); y0=int(min(max(by-r-0.62*H,0),1080-H))
    ox,oy=(i%2)*(W+6),32+(i//2)*(H+6)
    s.paste(A.crop((x0,y0,x0+W,y0+H)),(ox,oy))
    lab=f'FILM FRAME {f}  ON  cut x {x0}-{x0+W}, y {y0}-{y0+H} at film px'
    dr.rectangle((ox+4,oy+4,ox+10+6*len(lab),oy+18),fill=(0,0,0)); dr.text((ox+7,oy+5),lab,fill=(255,255,255))
dr.text((6,3),f'THE STAND, REVIEW setting (8 samples of the blur), drawn at 1920x1080, the cut ON at film px, real size. Frame numbers of join cb4be3a6.   {t}',fill=(255,255,255))
dr.text((6,17),note,fill=(255,220,150))
s.save(out); print(out,s.size,'%.3f MP'%(s.size[0]*s.size[1]/1e6))
