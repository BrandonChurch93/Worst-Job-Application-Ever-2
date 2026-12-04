from PIL import Image, ImageDraw, ImageFont
import os
B='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'; R='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
fb=ImageFont.truetype(B,15); fh=ImageFont.truetype(B,22); fr=ImageFont.truetype(R,17)
TW,TH,LH,COLS,HEAD,FOOT=320,180,24,8,88,8
def n_of(i):
    for k,(i0,n0,cnt) in enumerate([(0,0,48),(48,286,31),(79,472,26),(105,628,42),(147,876,21)],1):
        if i0<=i<i0+cnt: return k,n0+6*(i-i0)
rows=6; W=TW*COLS; H=HEAD+rows*(TH+LH)+FOOT
im=Image.new('RGB',(W,H),(244,242,236)); d=ImageDraw.Draw(im)
d.text((12,8),"The pinball scene alone, from rough pass 4: every fourth picture of the scene, 42 of its 168",font=fh,fill=(20,20,20))
d.text((12,38),"Read left to right, top to bottom. Under each picture: its piece and n, the frame of the scene counted from its first (60 frames are one second).",font=fr,fill=(40,40,40))
d.text((12,61),"A draft at every sixth frame, without sound. Pieces 4 and 5 are stand-ins, not the scene as it is planned. Stills cannot show how it moves.",font=fr,fill=(40,40,40))
out=[]
for t in range(42):
    i=4*t; k,n=n_of(i); x=(t%COLS)*TW; y=HEAD+(t//COLS)*(TH+LH)
    im.paste(Image.open(f't{t+1:02d}.png').convert('RGB'),(x,y))
    lab=f"piece {k}{' (stand-in)' if k>=4 else ''}  ·  n {n}"
    d.rectangle([x,y+TH,x+TW-1,y+TH+LH-1],fill=(244,242,236)); d.text((x+8,y+TH+3),lab,font=fb,fill=(20,20,20))
    out.append((t+1,k,n))
for c in range(1,COLS): d.line([(c*TW,HEAD),(c*TW,H-FOOT)],fill=(244,242,236),width=2)
for q in (86,82,78,74,70,66,62,58):
    im.save('sheet.jpg',quality=q,optimize=True,subsampling=0 if q>70 else 2)
    if os.path.getsize('sheet.jpg')<690000: break
print(im.size, 'quality',q, os.path.getsize('sheet.jpg'),'bytes')
print(' '.join(f'{k}:{n}' for _,k,n in out))
