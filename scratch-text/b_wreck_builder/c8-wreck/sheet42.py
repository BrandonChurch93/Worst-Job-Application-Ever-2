from PIL import Image, ImageDraw, ImageFont
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',11); FB=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',11)
LH=30; TW=400; TH=220
lines=open('sheet42.txt').read().rstrip('\n').split('\n'); FT=10+13*len(lines)
W=3*TW; H=2*(LH+TH)+FT
S=Image.new('RGB',(W,H),(14,14,16)); d=ImageDraw.Draw(S)
def put(im,x,y,l1,l2):
    assert d.textlength(l1,font=FB)<im.size[0]-6 and d.textlength(l2,font=F)<im.size[0]-6,(l1,l2,d.textlength(l1,font=FB),d.textlength(l2,font=F))
    S.paste(im,(x,y+LH)); d.text((x+4,y+2),l1,font=FB,fill=(240,240,240)); d.text((x+4,y+15),l2,font=F,fill=(190,190,190))
box=(450,270,850,490)
T=[('now','frame 10250: AS PUSHED, all lights on','left 97, right 92, below 91, above 69; whole frame 143.2'),
   ('glowbed','frame 10250: my glow of the button on the bed OFF','left 97, right 91, below 91, above 68; whole frame 143.1'),
   ('cone','frame 10250: the sky\'s light cone OFF','left 73, right 90, below 90, above 68; whole frame 136.8'),
   ('embers','frame 10250: my ember veins and flecks OFF','left 95, right 90, below 81, above 67; whole frame 142.3'),
   ('all','frame 10250: all three OFF','left 71, right 87, below 80, above 66; whole frame 135.7'),
   ('nowounds','frame 10250: my whole layer hidden, lights on','left 113, right 87, below 97, above 121; what lies under mine')]
for i,(v,l1,l2) in enumerate(T):
    put(Image.open(f's29/{v}/f10250.png').convert('RGB').crop(box),(i%3)*TW,(i//3)*(LH+TH),l1,l2)
for n,l in enumerate(lines):
    assert d.textlength(l,font=FB if n==0 else F)<W-12,(n,d.textlength(l,font=F),l)
    d.text((8,H-FT+5+n*13),l,font=FB if n==0 else F,fill=(240,240,240) if n==0 else (200,200,200))
S.save('sheet42.png'); print(S.size, S.size[0]*S.size[1]/1e6)
