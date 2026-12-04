# spiral pair at real size: ON (my shapes on) beside OFF. usage: sppair.py ONDIR OFFDIR trialframe joinframe x0 y0 out
import sys, subprocess, json
from PIL import Image, ImageDraw
on,off,f,j,x0,y0,out=sys.argv[1:8]; x0=int(x0); y0=int(y0); w,h=740,700
A=Image.open('%s/%s.png'%(on,f)).convert('RGB'); B=Image.open('%s/%s.png'%(off,f)).convert('RGB')
t=subprocess.check_output(['date','-u','+%Y-%m-%d %H:%MZ']).decode().strip()
s=Image.new('RGB',(2*w+6,h+44),(20,20,24)); d=ImageDraw.Draw(s)
s.paste(A.crop((x0,y0,x0+w,y0+h)),(0,44)); s.paste(B.crop((x0,y0,x0+w,y0+h)),(w+6,44))
d.text((6,4),f'TRIAL film frame {f} (the pinball helper\'s speed trial, its draft 7, slow run on; the same moment is frame {j} of join cb4be3a6)   cut x {x0}-{x0+w}, y {y0}-{y0+h} at film px, real size',fill=(255,255,255))
d.text((6,18),f'left ON: my shapes on, round 3: one tail from every side, leaning back along the way he came, pale at the glass (scratch, nothing committed) | right OFF: the same tree, my meshes hidden (my lights stay on)   drawn {t}',fill=(255,220,150))
d.text((6,31),'DRAFT tier (2 samples of the blur), drawn at 1920x1080: for placement only. The pinball helper\'s lift of his own lamp on the coils (its trial) is not in this tree.',fill=(255,120,120))
s.save(out); print(out,s.size,'%.3f MP'%(s.size[0]*s.size[1]/1e6))
