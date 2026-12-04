from PIL import Image, ImageDraw, ImageFont
import sys
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',12)
top,low,out=sys.argv[1],sys.argv[2],sys.argv[3]
TW,TH,LB=500,365,18
wins={10166:(700,560),10250:(912,530),10310:(912,530)}
note={10166:'the arrow and the left end of the button',10250:'the arrow and the button to the end of its word',10310:'the arrow and the button to the end of its word'}
s=Image.new('RGB',(TW*3,(TH+LB)*2),(18,18,18)); d=ImageDraw.Draw(s)
for c,f in enumerate((10166,10250,10310)):
    x,y=wins[f]
    for r,(tag,lab) in enumerate(((top,'AS PUSHED, cone as it is'),(low,'MEND, local'))):
        im=Image.open(f'K/{tag}-f{f}.png').convert('RGB').crop((x,y,x+TW,y+TH))
        s.paste(im,(c*TW,r*(TH+LB)+LB))
        d.text((c*TW+5,r*(TH+LB)+3),f'film frame {f}  {lab}  real size, x {x} to {x+TW}, y {y} to {y+TH}',font=font,fill=(235,235,235))
s.save(out); print(s.size,s.size[0]*s.size[1]/1e6)
