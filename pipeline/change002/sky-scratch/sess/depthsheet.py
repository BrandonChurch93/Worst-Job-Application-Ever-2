from PIL import Image, ImageDraw, ImageFont
import sys
new=sys.argv[1]; out=sys.argv[2]
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',12)
small=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',11)
frames=(8780,8820,8862,8869); before={8780:'x3',8820:'x3',8862:'x2',8869:'x2'}
W,H=1400,812
s=Image.new('RGB',(W,H),(18,18,18)); d=ImageDraw.Draw(s)
for i,f in enumerate(frames):
    x,y=(i%2)*560,(i//2)*333
    im=Image.open(f'K/{new}-f{f}.png').convert('RGB').resize((560,315),Image.LANCZOS)
    s.paste(im,(x,y+18)); d.text((x+5,y+3),f'frame {f}  NEW (depth pass), whole frame',font=font,fill=(235,235,235))
    im=Image.open(f'K/{before[f]}-f{f}.png').convert('RGB').resize((280,158),Image.LANCZOS)
    yy=i*166+4
    s.paste(im,(1120,yy)); d.rectangle((1120,yy,1120+150,yy+14),fill=(18,18,18)); d.text((1123,yy+1),f'{f}  AS PUSHED',font=small,fill=(235,235,235))
strip=[('w0',8929,(106,545,456,675),'r26 8929 BEFORE (join)'),('b4',8929,(106,545,456,675),'r26 8929 AFTER: guard, flash'),('w0',9259,(1334,410,1684,540),'r26 9259 BEFORE (join)'),('b4',9259,(1334,410,1684,540),'r26 9259 AFTER: flash')]
for i,(tag,f,box,lab) in enumerate(strip):
    im=Image.open(f'K/{tag}-f{f}.png').convert('RGB').crop(box)
    s.paste(im,(i*350,666+16)); d.text((i*350+5,666+2),lab+', real size',font=small,fill=(235,235,235))
s.save(out); print(s.size, s.size[0]*s.size[1]/1e6)
