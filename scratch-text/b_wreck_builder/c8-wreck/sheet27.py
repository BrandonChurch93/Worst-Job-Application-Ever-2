from PIL import Image, ImageDraw, ImageFont
LH=32; TW=500; H1=281; H2=305; TH=112
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',11); FB=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',11)
W=1500; H=(H1+LH)+(H2+LH)+TH
S=Image.new('RGB',(W,H),(14,14,16)); d=ImageDraw.Draw(S)
def put(im,x,y,l1,l2):
    S.paste(im,(x,y+LH)); d.text((x+5,y+3),l1,font=FB,fill=(240,240,240)); d.text((x+5,y+17),l2,font=F,fill=(190,190,190))
def op(f,D='s24/q'): return Image.open(f'{D}/f{f}.png').convert('RGB')
put(op(10106).resize((TW,H1),Image.LANCZOS),0,0,'film frame 10106, from above (whole frame)','one second after the beam; the day three quarters back')
put(op(10250).resize((TW,H1),Image.LANCZOS),TW,0,'film frame 10250, from above (whole frame)','he kneels at the button; full day')
ap=Image.open('../wreck-wt/references/approved-002/finish-button-left.png').convert('RGB').crop((222,87,1920,1044)).resize((TW,H1),Image.LANCZOS)
put(ap,2*TW,0,'the approved picture finish-button-left.png','cut so the button is as long as in 10106 (one scale)')
x0,y0=130,200
for i,(f,l2) in enumerate([(9864,'the beam has just crossed the floor'),(9872,'the beam burns: plates of floor in the air behind its head'),(9880,'the beam burns: the plates fall and break')]):
    put(op(f).crop((x0,y0,x0+TW,y0+H2)),i*TW,H1+LH,f'film frame {f}, the film\'s low lens, at real size',l2)
cols=open('sheet27.txt').read().split('\n---\n')
for c,t in enumerate(cols):
    for n,l in enumerate(t.split('\n')):
        d.text((c*TW+8,H-TH+5+n*13),l,font=FB if (c==0 and n==0) else F,fill=(240,240,240) if (c==0 and n==0) else (200,200,200))
S.save('sheet27.png'); print(S.size, S.size[0]*S.size[1]/1e6)
