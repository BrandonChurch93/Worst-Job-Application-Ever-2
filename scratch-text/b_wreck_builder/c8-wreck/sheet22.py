from PIL import Image, ImageDraw, ImageFont
import os
C='s23/c'; D='s23/d'
TW=470; LH=32; H1=290; H2=264; H3=150
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',11); FB=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',11)
W=TW*3; H=(H1+LH)+(H2+LH)+(H3+LH)
S=Image.new('RGB',(W,H),(14,14,16)); d=ImageDraw.Draw(S)
def put(im,x,y,l1,l2):
    S.paste(im,(x,y+LH)); d.text((x+5,y+3),l1,font=FB,fill=(240,240,240)); d.text((x+5,y+17),l2,font=F,fill=(190,190,190))
def op(D,f): return Image.open(f'{D}/f{f}.png').convert('RGB')
# row 1: real size cuts, the same window of the frame in all three
x0,y0=250,150
for i,(f,l2) in enumerate([(9864,'the beam burns: ground thrown up over it, pale dust behind'),(9880,'the beam burns: pieces fly back along it'),(9900,'the beam burns across the button')]):
    put(op(C,f).crop((x0,y0,x0+TW,y0+H1)),i*TW,0,f'film frame {f}, the film\'s low lens, at real size',l2)
# row 2: 10106 beside the approved picture at one scale (the button equally long in both)
y=H1+LH
im=op(C,10106); put(im.resize((TW,H2),Image.LANCZOS),0,y,'film frame 10106, from above','one second after the beam (whole frame)')
ap=Image.open('../wreck-wt/references/approved-002/finish-button-left.png').convert('RGB').crop((222,87,1920,1044)).resize((TW,H2),Image.LANCZOS)
put(ap,TW,y,'the approved picture finish-button-left.png','cut so the button is as long as in 10106')
for k,t in enumerate(open('sheet22.txt').read().split('\n')):
    d.text((2*TW+8,y+5+k*13),t,font=FB if k==0 else F,fill=(240,240,240) if k==0 else (200,200,200))
# row 3: the button at real size on 10100: wisps as they were, wisps switched off, wisps kept off the button
y=H1+LH+H2+LH
bx,by=int(os.environ.get('BX','300')),int(os.environ.get('BY','270'))
tiles=[(C,10100,'film frame 10100, real size: the smoke as it was','a wisp stands on the button\'s upper edge',(300,262)),(D,10100,'film frame 10100: the smoke kept off the button','the same frame with the new rule, nothing else changed',(300,262)),(D,10371,'film frame 10371, just after the press, real size','the new rule; no cut from before the rule was drawn',(420,310))]
for i,(DD,f,l1,l2,(bx,by)) in enumerate(tiles):
    put(op(DD,f).crop((bx,by,bx+TW,by+H3)),i*TW,y,l1,l2)
S.save('sheet22.png'); print(S.size, S.size[0]*S.size[1]/1e6)
