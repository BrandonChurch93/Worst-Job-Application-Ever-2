# strip.py OUT FIRSTPLAYED LASTPLAYED STEPPLAYED COLS : tiles in a row from the pieces' clips (pictures every second played frame), each labelled with its played frame
import sys, glob, subprocess, os, io
from PIL import Image, ImageDraw, ImageFont
out, a, b, st, cols = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4]), int(sys.argv[5])
D='/tmp/thu/pieces'
clips=[]
for d in sorted(os.listdir(D), key=int):
    for c in sorted(glob.glob(f'{D}/{d}/own-{d}-*-p*.mp4'), key=lambda p:int(p.split('-p')[-1].split('.')[0])):
        f0=int(os.path.basename(c).split('-')[1]); k=int(c.split('-p')[-1].split('.')[0]); clips.append((f0+(k-1)*400, c))
def grab(fr):
    for s,c in sorted(clips, reverse=True):
        if s<=fr:
            i=(fr-s)//2
            if i>=200: return None
            r=subprocess.run(['ffmpeg','-nostdin','-v','error','-i',c,'-vf',f'select=eq(n\\,{i})','-frames:v','1','-f','image2pipe','-c:v','png','-'],capture_output=True)
            return Image.open(io.BytesIO(r.stdout)).convert('RGB') if r.stdout else None
    return None
W,H,L=240,135,16; fr=list(range(a,b+1,st)); rows=(len(fr)+cols-1)//cols
sh=Image.new('RGB',(W*cols,(H+L)*rows),(0,0,0)); d=ImageDraw.Draw(sh); f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',12)
for i,x in enumerate(fr):
    im=grab(x); px,py=(i%cols)*W,(i//cols)*(H+L); d.text((px+4,py+1),f'{x}' + ('' if im else ' NOT IN'),font=f,fill=(255,255,255))
    if im: sh.paste(im.resize((W,H),Image.LANCZOS),(px,py+L))
sh.save(out); print(out, sh.size, round(sh.size[0]*sh.size[1]/1e6,3),'MP', os.path.getsize(out))
