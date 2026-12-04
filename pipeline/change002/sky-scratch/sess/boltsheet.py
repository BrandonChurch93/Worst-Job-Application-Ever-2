from PIL import Image, ImageDraw, ImageFont
import sys
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',13)
new=sys.argv[1]; out=sys.argv[2]
LB=20; W=500; H=700; X=1280; Y=0
tiles=[('jp',9558,'AS PUSHED 9fca6dd3 on join'),(new,9558,'NEW, local trial'),(new,9560,'NEW, local trial')]
s=Image.new('RGB',(W*3,H+LB),(18,18,18)); d=ImageDraw.Draw(s)
for i,(tag,f,lab) in enumerate(tiles):
    im=Image.open(f'K/{tag}-f{f}.png').convert('RGB').crop((X,Y,X+W,Y+H))
    s.paste(im,(i*W,LB)); d.text((i*W+5,3),f'film frame {f}  {lab}  real size, x {X} to {X+W}',font=font,fill=(235,235,235))
    if i: d.line([(i*W,0),(i*W,H+LB)],fill=(18,18,18),width=2)
s.save(out); print(out,s.size,round(s.size[0]*s.size[1]/1e6,3))
