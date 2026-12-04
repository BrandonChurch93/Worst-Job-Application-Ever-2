from PIL import Image, ImageDraw, ImageFont
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',11); FB=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',11)
LH=30; TW=480; TH=270
lines=open('sheet43.txt').read().rstrip('\n').split('\n'); FT=10+13*len(lines)
W=3*TW; H=2*(LH+TH)+FT
S=Image.new('RGB',(W,H),(14,14,16)); d=ImageDraw.Draw(S)
def put(im,x,y,l1,l2):
    assert d.textlength(l1,font=FB)<TW-6 and d.textlength(l2,font=F)<TW-6,(l1,l2,d.textlength(l1,font=FB),d.textlength(l2,font=F))
    S.paste(im,(x,y+LH)); d.text((x+4,y+2),l1,font=FB,fill=(240,240,240)); d.text((x+4,y+15),l2,font=F,fill=(190,190,190))
exec(open('sheet43.tiles').read())
for i,(path,l1,l2) in enumerate(T):
    put(Image.open(path).convert('RGB').resize((TW,TH),Image.LANCZOS),(i%3)*TW,(i//3)*(LH+TH),l1,l2)
for n,l in enumerate(lines):
    assert d.textlength(l,font=FB if n==0 else F)<W-12,(n,d.textlength(l,font=F),l)
    d.text((8,H-FT+5+n*13),l,font=FB if n==0 else F,fill=(240,240,240) if n==0 else (200,200,200))
S.save('sheet43.png'); print(S.size, S.size[0]*S.size[1]/1e6)
