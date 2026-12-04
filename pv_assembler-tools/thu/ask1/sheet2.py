# sheet2.py OUT PNG:FRAME:LABEL[:cut] ... : true drawn pictures with captions laid from pass 2's list; ':cut' = also a real-size cut around the phrase's panel
import sys, subprocess, os, json
from PIL import Image, ImageDraw, ImageFont
A='/tmp/thu/ask1'; LIST='/tmp/thu/cap2/out/work/captions-thu2/thu2.json'; R='/tmp/thu/cap2'
caps=json.load(open(LIST))['captions']
def lay(src, fr):
    one=f'{A}/one-{fr}.mp4'; out=f'{A}/one-{fr}-words.mp4'; png=f'{A}/n-{fr}.png'
    assert os.path.exists(src), src
    assert subprocess.run(['ffmpeg','-nostdin','-v','error','-y','-framerate','30','-i',src,'-frames:v','1','-c:v','libx264','-crf','12','-preset','medium','-pix_fmt','yuv420p',one]).returncode==0
    assert subprocess.run(['python3','/tmp/cap/waya.py','--lay',LIST,R,one,out,str(fr)],capture_output=True).returncode==0
    assert subprocess.run(['ffmpeg','-nostdin','-v','error','-y','-i',out,'-frames:v','1',png]).returncode==0
    return Image.open(png).convert('RGB')
W,H,L=544,306,24; tiles=[]
for a in sys.argv[2:]:
    p=a.split(':'); src,fr,lab=p[0],int(p[1]),p[2]; im=lay(src,fr)
    tiles.append((im.resize((W,H),Image.LANCZOS), f'played {fr}: {lab}'))
    if len(p)>3:
        c=[x for x in caps if x['first']<=fr<=x['last']][0]; x,y,w,h=c['panel']['box']; cx,cy=x+w/2,y+h/2
        x0=int(min(max(cx-W/2,0),960-W)); y0=int(min(max(cy-H/2,0),540-H))
        tiles.append((im.crop((x0,y0,x0+W,y0+H)), f'played {fr}: its panel, cut at real size'))
cols=3; rows=(len(tiles)+cols-1)//cols
sh=Image.new('RGB',(W*cols,(H+L)*rows),(0,0,0)); d=ImageDraw.Draw(sh); f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',14)
for i,(im,lab) in enumerate(tiles):
    x,y=(i%cols)*W,(i//cols)*(H+L); d.text((x+6,y+4),lab,font=f,fill=(255,255,255)); sh.paste(im,(x,y+L))
sh.save(sys.argv[1]); print(sys.argv[1], sh.size, os.path.getsize(sys.argv[1]), 'bytes', round(sh.size[0]*sh.size[1]/1e6,3),'MP')
