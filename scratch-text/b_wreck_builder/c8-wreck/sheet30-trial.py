from PIL import Image, ImageDraw, ImageFont
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',11); FB=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',11)
LH=30; TW=480; TH=270; FT=88
W=3*TW; H=2*(LH+TH)+FT
S=Image.new('RGB',(W,H),(14,14,16)); d=ImageDraw.Draw(S)
def put(im,x,y,l1,l2):
    S.paste(im,(x,y+LH)); d.text((x+4,y+2),l1,font=FB,fill=(240,240,240)); d.text((x+4,y+15),l2,font=F,fill=(190,190,190))
def op(f): return Image.open(f's25/a/f{f}.png').convert('RGB')
notes={9864:'the head of the beam has just reached the boss',9872:'the floor begins to tear past the button',9880:'plates rise along both lips',9888:'the tearing runs on toward the far edge',9896:'the last plates rise at the far end'}
for i,f in enumerate([9864,9872,9880,9888,9896]):
    put(op(f).resize((TW,TH),Image.LANCZOS),(i%3)*TW,(i//3)*(LH+TH),f'film frame {f}, the trial lens behind and above him',notes[f])
put(op(9888).crop((330,60,810,330)),2*TW,LH+TH,'film frame 9888, the middle of the frame at real size','the plates along the beam, as drawn at 960 by 540')
for n,l in enumerate(open('sheet30.txt').read().rstrip('\n').split('\n')):
    d.text((8,H-FT+5+n*13),l,font=FB if n==0 else F,fill=(240,240,240) if n==0 else (200,200,200))
    assert F.getlength(l) < W-12, (n, F.getlength(l))
S.save('sheet30.png'); print(S.size, S.size[0]*S.size[1]/1e6)
