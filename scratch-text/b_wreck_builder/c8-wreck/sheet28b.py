from PIL import Image, ImageDraw, ImageFont
import sys
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',11); FB=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',11)
D='s24/t'; LH=32; TW=640; H1=360; TH=90
W=2*TW; H=2*(H1+LH)+TH
S=Image.new('RGB',(W,H),(14,14,16)); d=ImageDraw.Draw(S)
def put(im,x,y,l1,l2):
    S.paste(im,(x,y+LH)); d.text((x+5,y+3),l1,font=FB,fill=(240,240,240)); d.text((x+5,y+17),l2,font=F,fill=(190,190,190))
def op(f): return Image.open(f'{D}/f{f}.png').convert('RGB').resize((TW,H1),Image.LANCZOS)
put(op(10106),0,0,'film frame 10106, from above (whole frame)','one second after the beam; the day three quarters back')
put(op(10250),TW,0,'film frame 10250, from above (whole frame), my layers ON: mean brightness '+sys.argv[1],'he walks to the button; full day')
ap=Image.open('../wreck-wt/references/approved-002/finish-button-left.png').convert('RGB').crop((222,87,1920,1044)).resize((TW,H1),Image.LANCZOS)
put(ap,0,H1+LH,'the approved picture finish-button-left.png','cut so the button is as long as in 10106 (one scale)')
put(op(10251),TW,H1+LH,'film frame 10251, from above, every layer of mine OFF: mean brightness '+sys.argv[2],'what the other helpers\' layers show without mine (no channel at all)')
for n,l in enumerate(open('sheet28b.txt').read().split('\n')):
    d.text((8,H-TH+5+n*13),l,font=FB if n==0 else F,fill=(240,240,240) if n==0 else (200,200,200))
S.save('sheet28b.png'); print(S.size, S.size[0]*S.size[1]/1e6)
