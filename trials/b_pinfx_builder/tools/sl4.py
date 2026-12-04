# the slow run on the pinball helper's draft 17 lens: the ball and 150 px round it at 960, ON. usage: sl4.py ONDIR out "note" f1 f2 f3 f4
import sys, subprocess, json
from PIL import Image, ImageDraw
on,out,note=sys.argv[1:4]; fs=sys.argv[4:]
T=500
t=subprocess.check_output(['date','-u','+%Y-%m-%d %H:%MZ']).decode().strip()
s=Image.new('RGB',(2*T+6,2*T+6+32),(20,20,24)); dr=ImageDraw.Draw(s)
for i,f in enumerate(fs):
    A=Image.open('%s/%s.png'%(on,f)).convert('RGB').resize((960,540),Image.LANCZOS); c=json.load(open('%s/%s.json'%(on,f))); bx,by,r=c['ballX']/2,c['ballY']/2,c['ballScreenPx']/4
    h=int(r+150); x0,y0=int(bx-h),int(by-h)
    tile=Image.new('RGB',(2*h,2*h),(60,0,60)); tile.paste(A.crop((max(x0,0),max(y0,0),min(x0+2*h,960),min(y0+2*h,540))),(max(-x0,0),max(-y0,0)))
    tile=tile.crop((h-T//2,h-T//2,h+T//2,h+T//2)) if 2*h>T else tile
    ox,oy=(i%2)*(T+6),32+(i//2)*(T+6)
    s.paste(tile,(ox+(T-tile.size[0])//2,oy+(T-tile.size[1])//2))
    lab=f'TRIAL FRAME {f}  ON  ball {2*r:.0f} px at 960, {min(150,T//2-int(r))} px round it'
    dr.rectangle((ox+4,oy+4,ox+10+6*len(lab),oy+18),fill=(0,0,0)); dr.text((ox+7,oy+5),lab,fill=(255,255,255))
dr.text((6,3),f'THE SLOW RUN on the pinball helper\'s draft 17 lens, DRAFT setting, drawn at 1920x1080, shown at 960. Purple = outside the frame.   {t}',fill=(255,255,255))
dr.text((6,17),note,fill=(255,220,150))
s.save(out); print(out,s.size,'%.3f MP'%(s.size[0]*s.size[1]/1e6))
