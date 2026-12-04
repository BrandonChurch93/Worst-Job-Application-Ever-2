# tiles.py : from the mail copy only (no draw). (a) one tile per laid phrase at its middle frame; (b) 24 tiles evenly across the film. Half size, labelled by played frame.
import json, subprocess, os
from PIL import Image, ImageDraw, ImageFont
F='/tmp/thu/join/thursday1-mail28.mp4'; N=6962
d=json.load(open('/tmp/thu/cap2/out/work/captions-thu2/thu2.json'))
A=[]
for i,c in enumerate(d['captions']):
    m=(c['first']+c['last'])//2; m-=m%2
    A.append((m, f"{i+1}/28 {c['key']} ph {c['phrase']} | played {m} (laid {c['first']}-{c['last']})" + (' DRAFT' if c.get('draft') else ''), '"'+c['words']+'"'))
B=[]
for k in range(24):
    n=int((k+0.5)*N/24); B.append((2*n, f"{k+1}/24 | played {2*n} | picture {n+1} of {N} | {n/30:.1f} s", ''))
idx=sorted({m//2 for m,_,_ in A+B})
sel='+'.join(f'eq(n\\,{n})' for n in idx)
os.makedirs('t',exist_ok=True)
rc=subprocess.call(['ffmpeg','-nostdin','-v','error','-y','-i',F,'-vf',f"select='{sel}',scale=480:270:flags=lanczos",'-vsync','0','t/%04d.png']); print('TILES EXIT',rc,len(idx),'wanted',len(os.listdir('t')),'made')
pic={n:f't/{j+1:04d}.png' for j,n in enumerate(idx)}
f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',11); fb=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',12)
def sheet(items,out,L):
    rows=(len(items)+1)//2; sh=Image.new('RGB',(960,(270+L)*rows),(0,0,0)); dr=ImageDraw.Draw(sh)
    for j,(m,l1,l2) in enumerate(items):
        x,y=(j%2)*480,(j//2)*(270+L); dr.text((x+4,y+1),l1,font=f,fill=(255,255,255))
        if l2: dr.text((x+4,y+14),l2,font=fb,fill=(255,220,120))
        sh.paste(Image.open(pic[m//2]).convert('RGB'),(x,y+L))
    sh.save(out); print(out, sh.size, round(sh.size[0]*sh.size[1]/1e6,3),'MP', os.path.getsize(out),'B', [m for m,_,_ in items])
for s in range(4): sheet(A[s*7:(s+1)*7], f'A{s+1}-of-4_laid-phrases-{s*7+1}-to-{s*7+7}_middle-frame_half-size_from-the-mail-copy.png', 28)
for s in range(3): sheet(B[s*8:(s+1)*8], f'B{s+1}-of-3_24-tiles-evenly-across_tiles-{s*8+1}-to-{s*8+8}_half-size_from-the-mail-copy.png', 16)
