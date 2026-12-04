import sys, json, subprocess
from PIL import Image, ImageDraw
out=sys.argv[1]; fs=[int(x) for x in sys.argv[2:7]]; note=sys.argv[7]
t=subprocess.check_output(['date','-u','+%Y-%m-%d %H:%MZ']).decode().strip()
emb=json.load(open('tmp/emb10e.json'))
W,H=470,380
s=Image.new('RGB',(3*W+12,2*H+6+34),(20,20,24)); dr=ImageDraw.Draw(s)
for i,f in enumerate(fs):
    A=Image.open(f'tmp/r10q/{f}.png').convert('RGB').resize((960,540),Image.LANCZOS); c=json.load(open(f'tmp/r10q/{f}.json')); bx,by=c['ballX']/2,c['ballY']/2
    x0=int(min(max(bx-345,0),960-W)); y0=int(min(max(by-(120 if f<=6553 else 215),0),540-H))
    ox,oy=(i%3)*(W+6),34+(i//3)*(H+6)
    s.paste(A.crop((x0,y0,x0+W,y0+H)),(ox,oy))
    lab=f'TRIAL FRAME {f}  x {x0}-{x0+W}, y {y0}-{y0+H} at 960'
    dr.rectangle((ox+3,oy+3,ox+9+6*len(lab),oy+17),fill=(0,0,0)); dr.text((ox+6,oy+4),lab,fill=(255,255,255))
ox,oy=2*(W+6),34+H+6
y=oy+8
for line in note.split('|'):
    dr.text((ox+8,y),line,fill=(255,220,150)); y+=15
for f in fs:
    e=emb.get(str(f),[]); c=json.load(open(f'tmp/r10q/{f}.json'))
    dr.text((ox+8,y),f'{f}: {len(e)} dots found by count; at 960: '+', '.join(f'({b[0]//2},{b[1]//2})' for b in e),fill=(220,220,220)); y+=15
dr.text((6,3),f'ROUND 10e on the pinball helper\'s draft 17 lens, DRAFT setting, drawn at 1920x1080, shown at half film px. Scratch tree, nothing committed.   {t}',fill=(255,255,255))
dr.text((6,18),'Glass light pulled back on the slow run; swells off while the body is long; embers shed from the fire\'s outer half.',fill=(200,200,200))
s.save(out); print(out,s.size,'%.3f MP'%(s.size[0]*s.size[1]/1e6))
