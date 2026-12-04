import sys
from PIL import Image, ImageDraw, ImageFont
f=int(sys.argv[1]); way=sys.argv[2]; out=sys.argv[3]; lines=sys.argv[4:]
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',13)
box=(810,550,1290,870)
off=Image.open(f'K/coff-f{f}.png').convert('RGB'); G=Image.open(f'K/c{way}-f{f}.png').convert('RGB')
s=Image.new('RGB',(1215,22+320+22+540+24),(24,24,24)); d=ImageDraw.Draw(s)
s.paste(off.crop(box),(0,22)); d.text((4,3),f'{f} present lens, cone off, real size',font=font,fill=(235,235,235))
s.paste(G.crop(box),(484,22)); d.text((488,3),f'{f} present lens, ground draft, real size',font=font,fill=(235,235,235))
s.paste(G.resize((960,540),Image.LANCZOS),(0,22+320+22)); d.text((4,22+320+3),f'{f} ground draft, whole frame at 960',font=font,fill=(235,235,235))
y=26
for l in lines: d.text((972,y),l,font=font,fill=(220,220,220)); y+=17
d.text((4,22+320+22+540+4),'cb4be3a6 clean, hd, present lens, no acting press patch. real size cut x 810 to 1290, y 550 to 870',font=font,fill=(200,200,200))
s.save(out); print(s.size, s.size[0]*s.size[1]/1e6)
