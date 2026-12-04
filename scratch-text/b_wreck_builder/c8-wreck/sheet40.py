from PIL import Image, ImageDraw, ImageFont
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',11); FB=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',11)
LH=30; TW=600; TH=338; CH=300
lines=open('sheet40.txt').read().rstrip('\n').split('\n'); FT=10+13*len(lines)
W=2*TW; H=2*LH+TH+CH+FT
S=Image.new('RGB',(W,H),(14,14,16)); d=ImageDraw.Draw(S)
def put(im,x,y,l1,l2):
    assert d.textlength(l1,font=FB)<im.size[0]-6 and d.textlength(l2,font=F)<im.size[0]-6,(l1,l2)
    S.paste(im,(x,y+LH)); d.text((x+4,y+2),l1,font=FB,fill=(240,240,240)); d.text((x+4,y+15),l2,font=F,fill=(190,190,190))
def op(dr,f): return Image.open(f's27/{dr}/f{f}.png').convert('RGB')
ap=Image.open('../wreck-wt/references/approved-002/finish-button-left.png').convert('RGB').crop((222,87,1920,1044))
t=lambda im: im.resize((TW,TH),Image.LANCZOS)
put(t(op('b',10250)),0,0,'film frame 10250, from above, by day, whole frame: NOW','the scorched band with the button in it')
put(t(ap),TW,0,'the approved picture (not a film frame), the same part of the room','for comparison only; not changed')
box=(390,180,690,330)
put(op('a',10250).crop(box).resize((TW,CH),Image.LANCZOS),0,LH+TH,'film frame 10250, the band\'s upper edge at twice the draft size: BEFORE','rows of small squares past the edge')
put(op('b',10250).crop(box).resize((TW,CH),Image.LANCZOS),TW,LH+TH,'film frame 10250, the same part: NOW','fine grit at the edge, turned chips farther out')
for n,l in enumerate(lines):
    assert d.textlength(l,font=FB if n==0 else F)<W-12,(n,d.textlength(l,font=F),l)
    d.text((8,H-FT+5+n*13),l,font=FB if n==0 else F,fill=(240,240,240) if n==0 else (200,200,200))
S.save('sheet40.png'); print(S.size, S.size[0]*S.size[1]/1e6)
