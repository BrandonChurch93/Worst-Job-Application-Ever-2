from PIL import Image, ImageDraw, ImageFont
import sys
D='s19/d'
TW,TH,LH=440,248,34
try: F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',12); FB=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',12)
except Exception: F=FB=ImageFont.load_default()
tiles=[
 (9864,'film frame 9864, the film\'s own low lens','the beam has just left the hands'),
 (9900,'film frame 9900, the film\'s own low lens','the beam burns; the arrow is on the right'),
 (9960,'film frame 9960, the film\'s lens rising','the boss breaks up in the beam'),
 (10046,'film frame 10046, from above','the beam goes out'),
 (10106,'film frame 10106, from above','one second after the beam'),
 (10200,'film frame 10200, from above','the arrow has walked to the button'),
]
W=TW*3; H=(TH+LH)*3
S=Image.new('RGB',(W,H),(14,14,16)); d=ImageDraw.Draw(S)
def put(im,i,l1,l2):
    x=(i%3)*TW; y=(i//3)*(TH+LH)
    S.paste(im,(x,y+LH)); d.text((x+5,y+3),l1,font=FB,fill=(240,240,240)); d.text((x+5,y+18),l2,font=F,fill=(190,190,190))
for i,(f,l1,l2) in enumerate(tiles):
    put(Image.open(f'{D}/f{f}.png').convert('RGB').resize((TW,TH),Image.LANCZOS),i,l1,l2)
ap=Image.open('../wreck-wt/references/approved-002/finish-button-left.png').convert('RGB').crop((222,87,1920,1044)).resize((TW,TH),Image.LANCZOS)
put(ap,6,'the approved picture finish-button-left.png','cut out so the button is as large as in 10200 above')
im=Image.open(f'{D}/f10370.png').convert('RGB')
cx,cy=int(sys.argv[1]) if len(sys.argv)>1 else 660, int(sys.argv[2]) if len(sys.argv)>2 else 380
x0=max(0,min(960-TW,cx-TW//2)); y0=max(0,min(540-TH,cy-TH//2))
put(im.crop((x0,y0,x0+TW,y0+TH)),7,'film frame 10370, the press, at real size','the whole word Submit; nothing of the wreck on it')
x=2*TW+8; y=2*(TH+LH)+6
for k,t in enumerate(open('sheet19.txt').read().split('\n')):
    d.text((x,y+k*15),t,font=FB if k==0 else F,fill=(240,240,240) if k==0 else (200,200,200))
S.save('sheet19.png'); print(S.size, S.size[0]*S.size[1]/1e6)
