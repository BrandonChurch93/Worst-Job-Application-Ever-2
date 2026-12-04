from PIL import Image, ImageDraw, ImageFont
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',11); FB=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',11)
D='s24/t'; LH=30; CX,CY,CW,CH=0,170,580,310; K=375/CW; TW=375; TH=round(CH*K)
frames=[(9856,'the beam is 18 frames old; its head is past the button'),(9860,'the floor is scored; the tearing front starts'),(9864,'the beam\'s head has left the page'),(9868,'the front runs on behind the head'),(9872,'plates rise at the front'),(9876,'the first plates fall behind it'),(9880,'the front is two thirds along the cut'),(9884,''),(9888,''),(9892,'the front reaches the far wall'),(9896,'the last plates are in the air')]
W=4*TW; H=3*(TH+LH)
S=Image.new('RGB',(W,H),(14,14,16)); d=ImageDraw.Draw(S)
for i,(f,l2) in enumerate(frames):
    x=(i%4)*TW; y=(i//4)*(TH+LH)
    im=Image.open(f'{D}/f{f}.png').convert('RGB').crop((CX,CY,CX+CW,CY+CH)).resize((TW,TH),Image.LANCZOS)
    S.paste(im,(x,y+LH)); d.text((x+5,y+2),f'film frame {f}, the film\'s low lens',font=FB,fill=(240,240,240)); d.text((x+5,y+15),l2,font=F,fill=(190,190,190))
x=3*TW; y=2*(TH+LH)
for n,l in enumerate(open('sheet28a.txt').read().split('\n')):
    d.text((x+8,y+6+n*13),l,font=FB if n==0 else F,fill=(240,240,240) if n==0 else (200,200,200))
S.save('sheet28a.png'); print(S.size, S.size[0]*S.size[1]/1e6)
