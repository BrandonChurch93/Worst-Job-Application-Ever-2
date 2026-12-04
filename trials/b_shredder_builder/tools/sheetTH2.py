import sys
from PIL import Image, ImageDraw, ImageFont
src='/tmp/slice-4284/frames'
C={4744:(300,270),4746:(320,270),4748:(340,290),4750:(410,300),4754:(520,360),4758:(430,290)}
f16=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf',14)
f13=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf',12)
CW,CH,TW,L,HD=320,300,480,24,26
sheet=Image.new('RGB',(TW*3,HD+(CH+L)*2),(18,18,18))
d=ImageDraw.Draw(sheet)
d.text((8,5),sys.argv[2],font=f16,fill=(235,235,235))
for i,(f,(cx,cy)) in enumerate(C.items()):
    im=Image.open(f'{src}/f-{f:05d}.png').convert('RGB')
    assert im.size==(960,540)
    x0=min(max(cx-CW//2,0),960-CW); y0=min(max(cy-CH//2,0),540-CH)
    x,y=(i%3)*TW,HD+(i//3)*(CH+L)
    sheet.paste(im.crop((x0,y0,x0+CW,y0+CH)),(x,y))
    sm=im.resize((156,88),Image.LANCZOS)
    sheet.paste(sm,(x+CW+2,y))
    k=156/960
    d.rectangle((x+CW+2+x0*k,y+y0*k,x+CW+2+(x0+CW)*k,y+(y0+CH)*k),outline=(255,255,0))
    d.text((x+CW+6,y+94),'whole frame,\nsmall; the box\nis the cut',font=f13,fill=(200,200,200))
    d.text((x+6,y+CH+4),f'played {f}, real-size cut round the ball, draft',font=f16,fill=(235,235,235))
sheet.save(sys.argv[1],optimize=True)
print(sheet.size, sheet.size[0]*sheet.size[1]/1e6,'MP')
