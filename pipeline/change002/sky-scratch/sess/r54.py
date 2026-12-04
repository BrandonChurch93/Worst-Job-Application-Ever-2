import sys
from PIL import Image, ImageDraw, ImageFont
f=int(sys.argv[1]); out=sys.argv[2]; ways=sys.argv[3].split(',') if len(sys.argv)>3 else ['off','A']
names={'off':'cone off','A':'draft A','I':'draft A with the words mend','old':'as drawn'}
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',14)
box=(320,150,910,870)
s=Image.new('RGB',(590*2+4+295+4,22+720+26),(24,24,24)); d=ImageDraw.Draw(s)
for i,w in enumerate(ways):
    im=Image.open(f'K/n{w}-f{f}.png').convert('RGB')
    s.paste(im.crop(box),(i*594,22)); d.text((i*594+4,3),f'{f} near lens, {names[w]}, real size',font=font,fill=(235,235,235))
im=Image.open(f'K/nold-f{f}.png').convert('RGB').crop(box).resize((295,360),Image.LANCZOS)
s.paste(im,(1188,22)); d.text((1192,3),f'{f} as drawn, half size',font=font,fill=(235,235,235))
y=22+364
for line in sys.argv[4:]:
    d.text((1192,y),line,font=font,fill=(220,220,220)); y+=18
d.text((4,22+720+5),'cb4be3a6 clean, hd, the camera helper\'s near lens (trial row 10300 to 10400), no acting press patch. cut x 320 to 910, y 150 to 870',font=font,fill=(200,200,200))
s.save(out); print(s.size, s.size[0]*s.size[1]/1e6)
