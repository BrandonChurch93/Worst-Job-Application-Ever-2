import json
from PIL import Image, ImageDraw, ImageFont
f2=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',13)
P={int(k):v for k,v in json.load(open('proj.json')).items()}
src={9864:'sd123',9870:'sd120',9900:'sd123',9935:'sd121',9945:'sd123',9960:'sd123',9975:'sd123'}
note={9870:'9870 room, eye south, az -97, pillar 3 hidden',9900:'9900 room',9935:'9935 rise, eye south-south-east, az -75',9960:'9960 rise, 62 degrees up'}
W,H=640,360
R1,R2=72,90
S=Image.new('RGB',(2*W,16+2*H+R1+R2),(18,18,18)); d=ImageDraw.Draw(S)
d.text((6,1),'SHEET B  DARK ROOM  film frames 9864 to 9975: rows room and rise, NEAR side. Draft, local trial rows on local join 3f4fe0f2, nothing pushed. Below: the word at REAL size.',font=f2,fill=(255,255,255))
def lab(x,y,t,c=(255,220,90)):
    w=d.textlength(t,font=f2); d.rectangle((x,y,x+w+8,y+17),fill=(0,0,0)); d.text((x+4,y+1),t,font=f2,fill=c)
for i,f in enumerate((9870,9900,9935,9960)):
    im=Image.open('%s/f%06d.png'%(src[f],f)).convert('RGB')
    x0,y0=(i%2)*W,16+(i//2)*H
    S.paste(im.resize((W,H),Image.LANCZOS),(x0,y0)); lab(x0+2,y0+2,note[f])
C={int(k):v for k,v in json.load(open('wc.json')).items()}
def cut(f,x0,y0,w,h,dy,low,right=False):
    im=Image.open('%s/f%06d.png'%(src[f],f)).convert('RGB')
    cx,cy=C[f][0],C[f][1]+dy
    bx,by=max(0,min(1920-w,cx-w//2)),max(0,min(1080-h,cy-h//2))
    S.paste(im.crop((bx,by,bx+w,by+h)),(x0,y0)); t='%d word, baseline %s deg'%(f,P[f]['base']); lab(x0+(w-d.textlength(t,font=f2)-12 if right else 2),y0+(h-19 if low else 2),t,(90,255,120))
R1,R2=62,100
for i,f in enumerate((9864,9870,9900)): cut(f,i*427,16+2*H,426,R1,-8,False,True)
for i,f in enumerate((9935,9945)): cut(f,i*320,16+2*H+R1,320,R2,8,True)
for i,f in enumerate((9960,9975)): cut(f,(i+2)*320,16+2*H+R1,320,R2,2,False,True)
S.save('sheetB.png'); print(S.size,S.size[0]*S.size[1])
