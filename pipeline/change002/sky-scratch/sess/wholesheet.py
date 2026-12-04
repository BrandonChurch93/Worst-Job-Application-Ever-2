from PIL import Image, ImageDraw, ImageFont
import sys
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',13)
f=int(sys.argv[1]); out=sys.argv[2]; rows=list(zip(sys.argv[3::2],sys.argv[4::2]))
LB=18
s=Image.new('RGB',(960,(540+LB)*len(rows)),(18,18,18)); d=ImageDraw.Draw(s)
for r,(tag,lab) in enumerate(rows):
    im=Image.open(f'K/{tag}-f{f}.png').convert('RGB').resize((960,540),Image.LANCZOS)
    s.paste(im,(0,r*(540+LB)+LB)); d.text((5,r*(540+LB)+2),f'film frame {f}  {lab}  whole frame at half size',font=font,fill=(235,235,235))
s.save(out); print(out,s.size,round(s.size[0]*s.size[1]/1e6,3))
