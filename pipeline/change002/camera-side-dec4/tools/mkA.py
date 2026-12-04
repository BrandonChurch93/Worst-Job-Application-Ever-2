import json
from PIL import Image, ImageDraw, ImageFont
f2=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',13)
P={int(k):v for k,v in json.load(open('proj.json')).items()}
src={9790:'sd123',9838:'sd125',9845:'sd125',9858:'sd125'}
note={9790:'9790 wide, eye south-east, az -43',9838:'9838 the fire, eye south-south-west and above, az -105, el 36',9845:'9845 same row',9858:'9858 same row'}
W,H,CW,CH=640,360,220,180
OFF={9790:(790,640),9838:(890,585),9845:(700,610),9858:(700,615)}
S=Image.new('RGB',(2*W+CW,32+2*H),(18,18,18)); d=ImageDraw.Draw(S)
d.text((6,1),'SHEET A (REPLACES the first)  DARK ROOM  film frames 9790, 9838, 9845, 9858: rows wide and behind on the NEAR (south) side. Draft tier. Local trial rows, nothing pushed. Local join 3f4fe0f2 =',font=f2,fill=(255,255,255))
d.text((6,16),'camera 762d1e94 + fight 698f8afa + acting 2c9d104e + wreck f81fa9ff + boss d40636b2. Left: WHOLE frames at a third. Right: REAL size cuts, 220 by 180, of the box on each frame (his hands).',font=f2,fill=(255,255,255))
def lab(x,y,t,c=(255,220,90)):
    w=d.textlength(t,font=f2); d.rectangle((x,y,x+w+8,y+17),fill=(0,0,0)); d.text((x+4,y+1),t,font=f2,fill=c)
for i,f in enumerate((9790,9838,9845,9858)):
    im=Image.open('%s/f%06d.png'%(src[f],f)).convert('RGB')
    x0,y0=(i%2)*W,32+(i//2)*H
    S.paste(im.resize((W,H),Image.LANCZOS),(x0,y0))
    h,ft=P[f]['head'],P[f]['palms']
    cx,cy=OFF[f]
    bx,by=max(0,min(1920-CW,cx-CW//2)),max(0,min(1080-CH,cy-CH//2))
    d.rectangle((x0+bx/3,y0+by/3,x0+(bx+CW)/3,y0+(by+CH)/3),outline=(90,255,120))
    lab(x0+2,y0+2,note[f])
    S.paste(im.crop((bx,by,bx+CW,by+CH)),(2*W,32+i*CH))
    lab(2*W+2,32+i*CH+2,'%d real size'%f,(90,255,120))
S.save('sheetA.png'); print(S.size,S.size[0]*S.size[1])
