import sys,subprocess
from PIL import Image,ImageDraw
f=sys.argv[1]; outp=sys.argv[2]; patch=sys.argv[3]
t=subprocess.check_output(['date','-u','+%Y-%m-%d %H:%MZ']).decode().strip()
fin=Image.open(f'fin/on_{f}.png').convert('RGB').resize((960,540),Image.LANCZOS); dr_=Image.open(f'fin/draft{patch}_{f}.png').convert('RGB')
box=(230,0,730,400); w=500; h=400
s=Image.new('RGB',(2*w+6,h+32),(20,20,24)); d=ImageDraw.Draw(s)
s.paste(fin.crop(box),(0,32)); s.paste(dr_.crop(box),(w+6,32))
d.text((6,3),f'film frame {f}, the two tiers side by side at 960 (cut x {box[0]*2}-{box[2]*2}, y {box[1]*2}-{box[3]*2} at film px), patch {patch} on fc6145c7, local; numbers of join cb4be3a6',fill=(255,255,255))
d.text((6,17),f'left FINAL tier (24 samples, drawn at 1920x1080, shown at half size) | right DRAFT tier (2 samples, drawn at 960x540)   same tree   {t}',fill=(255,220,150))
s.save(outp); print(outp,s.size,round(s.size[0]*s.size[1]/1e6,3),'MP')
