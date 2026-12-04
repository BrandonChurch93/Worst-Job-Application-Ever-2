# look.py OUT COLS X Y W H FRAMES... : half-size tiles from the words copy with a proposed panel box outlined (box in pixels of the 960x540 film). My own look only.
import sys, subprocess, os, glob
from PIL import Image, ImageDraw, ImageFont
out=sys.argv[1]; cols=int(sys.argv[2]); bx=[float(v) for v in sys.argv[3:7]]; fr=[int(v) for v in sys.argv[7:]]
idx=sorted({f//2 for f in fr}); sel='+'.join(f'eq(n\\,{n})' for n in idx)
T='t-'+os.path.basename(out)[:8]; os.makedirs(T,exist_ok=True)
subprocess.call(['ffmpeg','-nostdin','-v','error','-y','-i','/tmp/thu/join/thursday1-words.mp4','-vf',f"select='{sel}',scale=480:270:flags=lanczos",'-vsync','0',T+'/%04d.png'])
f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',11)
rows=(len(idx)+cols-1)//cols; sh=Image.new('RGB',(480*cols,286*rows),(0,0,0)); dr=ImageDraw.Draw(sh)
for j,n in enumerate(idx):
    x,y=(j%cols)*480,(j//cols)*286; dr.text((x+4,y+1),f'played {2*n}',font=f,fill=(255,255,255)); sh.paste(Image.open(f'{T}/{j+1:04d}.png').convert('RGB'),(x,y+16))
    dr.rectangle([x+bx[0]/2,y+16+bx[1]/2,x+(bx[0]+bx[2])/2,y+16+(bx[1]+bx[3])/2],outline=(255,0,255))
sh.save(out); print(out, sh.size, round(sh.size[0]*sh.size[1]/1e6,3),'MP')
