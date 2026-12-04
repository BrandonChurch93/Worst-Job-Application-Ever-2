from PIL import Image, ImageDraw, ImageFont
D='s24/b'
TW=440; LH=32; H1=270; H2=248
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',11); FB=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',11)
W=TW*3; H=(H1+LH)+(H2+LH)*2
S=Image.new('RGB',(W,H),(14,14,16)); d=ImageDraw.Draw(S)
def put(im,x,y,l1,l2):
    S.paste(im,(x,y+LH)); d.text((x+5,y+3),l1,font=FB,fill=(240,240,240)); d.text((x+5,y+17),l2,font=F,fill=(190,190,190))
def op(f): return Image.open(f'{D}/f{f}.png').convert('RGB')
x0,y0=250,160
for i,(f,l2) in enumerate([(9864,'the beam burns: rocks still clump over it'),(9880,'the beam burns: rocks and a spray of small pieces'),(9900,'the beam burns across the button')]):
    put(op(f).crop((x0,y0,x0+TW,y0+H1)),i*TW,0,f'film frame {f}, the film\'s low lens, at real size',l2)
y=H1+LH
im=op(10106); put(im.resize((TW,H2),Image.LANCZOS),0,y,'film frame 10106, from above (whole frame)','one second after the beam')
ap=Image.open('../wreck-wt/references/approved-002/finish-button-left.png').convert('RGB').crop((222,87,1920,1044)).resize((TW,H2),Image.LANCZOS)
put(ap,TW,y,'the approved picture finish-button-left.png','cut so the button is as long as in 10106')
put(im.crop((215,250,215+TW,250+H2)),2*TW,y,'film frame 10106 at real size: the cut before the button','dark now, pale lips; it ends 44 px before the kneel spot')
y+=H2+LH
k=op(10250); put(k.crop((300,230,300+TW,230+H2)),0,y,'film frame 10250 at real size: he kneels at the button','the ground under him is whole (the cut ends before it)')
put(k.resize((TW,H2),Image.LANCZOS),TW,y,'film frame 10250, the whole frame','')
for n,t in enumerate(open('sheet24.txt').read().split('\n')):
    d.text((2*TW+8,y+6+n*13),t,font=FB if n==0 else F,fill=(240,240,240) if n==0 else (200,200,200))
S.save('sheet24.png'); print(S.size, S.size[0]*S.size[1]/1e6)
