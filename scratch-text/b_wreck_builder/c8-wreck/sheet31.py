from PIL import Image, ImageDraw, ImageFont
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',11); FB=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',11)
TW=232; TH=131; LH=14; C=6
lines=open('sheet31.txt').read().rstrip('\n').split('\n'); FT=10+13*len(lines)
tiles=[(9850,'9850, from behind, whole frame',None)]+[(f,f'film frame {f}',(130,0,830,394)) for f in range(9865,9894)]
R=(len(tiles)+C-1)//C; W=C*TW; H=R*(TH+LH)+FT
S=Image.new('RGB',(W,H),(14,14,16)); d=ImageDraw.Draw(S)
for i,(f,l,box) in enumerate(tiles):
    x=(i%C)*TW; y=(i//C)*(TH+LH); im=Image.open(f's26/w/f{f}.png').convert('RGB')
    if box: im=im.crop(box)
    assert d.textlength(l,font=FB)<TW-4,l
    S.paste(im.resize((TW,TH),Image.LANCZOS),(x,y+LH)); d.text((x+3,y+1),l,font=FB,fill=(240,240,240))
for n,l in enumerate(lines):
    assert d.textlength(l,font=FB if n==0 else F)<W-12,(n,d.textlength(l,font=F),l)
    d.text((8,H-FT+5+n*13),l,font=FB if n==0 else F,fill=(240,240,240) if n==0 else (200,200,200))
S.save('sheet31.png'); print(S.size, S.size[0]*S.size[1]/1e6, len(tiles))
