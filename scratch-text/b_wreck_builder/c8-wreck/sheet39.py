from PIL import Image, ImageDraw, ImageFont
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',11); FB=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',11)
LH=30; TW=600; TH=338; CH=450
lines=open('sheet39.txt').read().rstrip('\n').split('\n'); FT=10+13*len(lines)
W=2*TW; H=2*LH+TH+CH+FT
S=Image.new('RGB',(W,H),(14,14,16)); d=ImageDraw.Draw(S)
def put(im,x,y,l1,l2):
    assert d.textlength(l1,font=FB)<im.size[0]-6 and d.textlength(l2,font=F)<im.size[0]-6,(l1,l2)
    S.paste(im,(x,y+LH)); d.text((x+4,y+2),l1,font=FB,fill=(240,240,240)); d.text((x+4,y+15),l2,font=F,fill=(190,190,190))
def op(f): return Image.open(f's27/r/f{f}.png').convert('RGB')
t=lambda im: im.resize((TW,TH),Image.LANCZOS)
put(t(op(8086)),0,0,'film frame 8086, from above, after the strafing run, whole frame','the two rows of pits run from the boss to the right edge')
put(t(op(8035)),TW,0,'film frame 8035, the high lens while the guns strafe, whole frame','the pits open one after another toward the lens')
put(op(8086).crop((560,230,960,380)).resize((W,CH),Image.LANCZOS),0,LH+TH,'film frame 8086, from above: the two rows at three times the draft size','pits with soot and lifted chips; the arrow at the right edge; the pit nearest him (beside the fallen pillar) kept small')
for n,l in enumerate(lines):
    assert d.textlength(l,font=FB if n==0 else F)<W-12,(n,d.textlength(l,font=F),l)
    d.text((8,H-FT+5+n*13),l,font=FB if n==0 else F,fill=(240,240,240) if n==0 else (200,200,200))
S.save('sheet39.png'); print(S.size, S.size[0]*S.size[1]/1e6)
