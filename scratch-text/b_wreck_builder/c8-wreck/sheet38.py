from PIL import Image, ImageDraw, ImageFont
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',11); FB=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',11)
LH=30; TW=600; CH=400; SW=400; SH=225
lines=open('sheet38.txt').read().rstrip('\n').split('\n'); FT=10+13*len(lines)
W=2*TW; H=2*LH+CH+SH+FT
S=Image.new('RGB',(W,H),(14,14,16)); d=ImageDraw.Draw(S)
def put(im,x,y,l1,l2):
    assert d.textlength(l1,font=FB)<im.size[0]-6 and d.textlength(l2,font=F)<im.size[0]-6,(l1,l2)
    S.paste(im,(x,y+LH)); d.text((x+4,y+2),l1,font=FB,fill=(240,240,240)); d.text((x+4,y+15),l2,font=F,fill=(190,190,190))
def op(dr,f): return Image.open(f's27/{dr}/f{f}.png').convert('RGB')
box=(300,60,900,460)
put(op('k',8035).crop(box),0,0,'film frame 8035, the guns strafe, real size: BEFORE (as pushed)','the two rows of pits run from the boss toward the lens')
put(op('m',8035).crop(box),TW,0,'film frame 8035, the same part of the frame: NOW','pits half again as large, dark soot round each')
s=lambda im: im.resize((SW,SH),Image.LANCZOS)
put(s(op('m',8125)),0,LH+CH,'film frame 8125, the swept beam, whole frame','the rows of pits lie at the right, behind the boss')
put(s(op('k',8420)),SW,LH+CH,'film frame 8420, he crawls to the pillar, whole frame','unchanged: the floor round him nearly whole')
put(s(op('k',8600)),2*SW,LH+CH,'film frame 8600, he hides behind the pillar, whole frame','unchanged: chips and one slab, the wreck out of focus')
for n,l in enumerate(lines):
    assert d.textlength(l,font=FB if n==0 else F)<W-12,(n,d.textlength(l,font=F),l)
    d.text((8,H-FT+5+n*13),l,font=FB if n==0 else F,fill=(240,240,240) if n==0 else (200,200,200))
S.save('sheet38.png'); print(S.size, S.size[0]*S.size[1]/1e6)
