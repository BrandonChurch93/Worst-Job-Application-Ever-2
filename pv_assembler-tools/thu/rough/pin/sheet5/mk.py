from PIL import Image, ImageDraw, ImageFont
import os, subprocess, sys
F='/tmp/thu/rough/pin/pinball-rough-pass-5_five-pieces_every-sixth-frame_silent.mp4'
OUT='/tmp/thu/rough/pin/pinball-rough-pass-5_the-scene-alone_every-third-picture_41-tiles.jpg'
B='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'; R='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
fb=ImageFont.truetype(B,12); fh=ImageFont.truetype(B,17); fr=ImageFont.truetype(R,12)
TW,TH,LH,COLS,HEAD,FOOT=192,108,19,7,74,6
P=[(0,0,34),(34,200,31),(65,386,14),(79,465,24),(103,606,19)]
def n_of(i):
    for k,(i0,n0,cnt) in enumerate(P,1):
        if i0<=i<i0+cnt: return k,n0+6*(i-i0)
idx=[3*t for t in range(41)]
sel='+'.join(f'eq(n,{56+i})' for i in idx)
subprocess.run(['ffmpeg','-v','error','-y','-i',F,'-vf',f"select='{sel}',scale={TW}:{TH}:flags=lanczos",'-vsync','0','t%02d.png'],check=True)
rows=6; W=TW*COLS; H=HEAD+rows*(TH+LH)+FOOT
im=Image.new('RGB',(W,H),(244,242,236)); d=ImageDraw.Draw(im)
d.text((8,6),"The pinball scene alone, from rough pass 5 (a draft): every third picture of the scene, 41 of its 122",font=fh,fill=(20,20,20))
d.text((8,30),"Read left to right, top to bottom. Under each picture: its piece and n, the frame of the scene counted from its first (60 frames are one second; the scene is 720).",font=fr,fill=(40,40,40))
d.text((8,44),"Piece 1 fills row 1 and five of row 2; piece 2 runs from there to the first of row 4; piece 3 is the next five; piece 4 runs from the last of row 4 through row 5; piece 5 is row 6.",font=fr,fill=(40,40,40))
d.text((8,58),"Drawn at every sixth frame, without sound. Stills cannot show how it moves.",font=fr,fill=(40,40,40))
out=[]
for t,i in enumerate(idx):
    k,n=n_of(i); x=(t%COLS)*TW; y=HEAD+(t//COLS)*(TH+LH)
    im.paste(Image.open(f't{t+1:02d}.png').convert('RGB'),(x,y))
    d.text((x+5,y+TH+2),f"piece {k}  ·  n {n}",font=fb,fill=(20,20,20)); out.append((t+1,k,n))
for c in range(1,COLS): d.line([(c*TW,HEAD),(c*TW,H-FOOT)],fill=(244,242,236),width=2)
for q in (92,88,84,80,76,72):
    im.save(OUT,quality=q,optimize=True,subsampling=0)
    if os.path.getsize(OUT)<690000: break
print(im.size, round(W*H/1e6,3),'megapixels, quality',q, os.path.getsize(OUT),'bytes')
print(' '.join(f'{k}:{n}' for _,k,n in out))
