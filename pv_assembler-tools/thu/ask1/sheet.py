# ASK 1 sheet: true frames of Thursday's draw with captions laid (pass 2 list, cut-out pass, bd814772+8c0d9379)
import sys, subprocess, os
from PIL import Image, ImageDraw, ImageFont
A='/tmp/thu/ask1'; LIST='/tmp/thu/cap2/out/work/captions-thu2/thu2.json'; R='/tmp/thu/cap2'
def lay_png(fr):
    src=f'/tmp/slice-0/frames/f-{fr:05d}.png'; one=f'{A}/one-{fr}.mp4'; out=f'{A}/one-{fr}-words.mp4'; png=f'{A}/n-{fr}.png'
    assert os.path.exists(src), src
    assert subprocess.run(['ffmpeg','-nostdin','-v','error','-y','-framerate','30','-i',src,'-frames:v','1','-c:v','libx264','-crf','16','-preset','medium','-pix_fmt','yuv420p',one]).returncode==0
    assert subprocess.run(['python3','/tmp/cap/waya.py','--lay',LIST,R,one,out,str(fr)]).returncode==0
    assert subprocess.run(['ffmpeg','-nostdin','-v','error','-y','-i',out,'-frames:v','1',png]).returncode==0
    return Image.open(png).convert('RGB')
tiles=[]
b=Image.open(f'{A}/b1-7100-pass2.png').convert('RGB')
tiles.append((b.resize((640,360),Image.LANCZOS),'played 7100: B1, whole picture at two thirds size (from the clip of 6322-7718)'))
tiles.append((b.crop((160,180,800,540)),'played 7100: B1 panel, cut at real size (x 160-800, y 180-540)'))
for fr,lab in [(int(x.split(':')[0]),x.split(':',1)[1]) for x in sys.argv[2:]]:
    im=lay_png(fr); tiles.append((im.resize((640,360),Image.LANCZOS),f'played {fr}: {lab}, whole picture at two thirds size (drawn picture)'))
cols=2; rows=(len(tiles)+1)//2; W,H,L=640,360,24
sh=Image.new('RGB',(W*cols,(H+L)*rows),(0,0,0)); d=ImageDraw.Draw(sh); f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',14)
for i,(im,lab) in enumerate(tiles):
    x,y=(i%cols)*W,(i//cols)*(H+L); d.text((x+6,y+4),lab,font=f,fill=(255,255,255)); sh.paste(im,(x,y+L))
sh.save(sys.argv[1]); print(sys.argv[1], sh.size, os.path.getsize(sys.argv[1]), 'bytes', round(sh.size[0]*sh.size[1]/1e6,3),'MP')
