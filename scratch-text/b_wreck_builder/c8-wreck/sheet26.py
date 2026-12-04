from PIL import Image, ImageDraw, ImageFont
LH=32; W1=600; H1=338; TW=500; H2=330
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',11); FB=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',11)
W=1500; H=(H1+LH)+(H2+LH)
S=Image.new('RGB',(W,H),(14,14,16)); d=ImageDraw.Draw(S)
def put(im,x,y,l1,l2):
    S.paste(im,(x,y+LH)); d.text((x+5,y+3),l1,font=FB,fill=(240,240,240)); d.text((x+5,y+17),l2,font=F,fill=(190,190,190))
def op(f,D): return Image.open(f'{D}/f{f}.png').convert('RGB')
put(op(10106,'s24/n').resize((W1,H1),Image.LANCZOS),0,0,'film frame 10106, from above (whole frame, MEASURED draw)','one second after the beam; the day is three quarters back')
ap=Image.open('../wreck-wt/references/approved-002/finish-button-left.png').convert('RGB').crop((222,87,1920,1044)).resize((W1,H1),Image.LANCZOS)
put(ap,W1,0,'the approved picture finish-button-left.png','cut so the button is as long as in 10106 (one scale)')
for n,t in enumerate(open('sheet26.txt').read().split('\n')):
    d.text((2*W1+8,6+n*13),t,font=FB if n==0 else F,fill=(240,240,240) if n==0 else (200,200,200))
x0,y0=130,200
for i,(f,D,l2) in enumerate([(9864,'s24/k','the beam has just crossed the floor: plates of floor thrown up along it'),(9880,'s24/l','the beam burns: the plates in the air, lit blue-white by it'),(9900,'s24/l','the beam burns: the plates come down')]):
    put(op(f,D).crop((x0,y0,x0+TW,y0+H2)),i*TW,H1+LH,f'film frame {f}, the film\'s low lens, at real size',l2)
S.save('sheet26.png'); print(S.size, S.size[0]*S.size[1]/1e6)
