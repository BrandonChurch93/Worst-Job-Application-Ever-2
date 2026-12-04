# sheet6/mk.py PLAN.json OUT.jpg [TITLE] : one sheet of the scene alone, 30 tiles, labels 18 px, < 700 KB, < 1.15 megapixels.
# Named pictures = the first drawn picture on or after the named frame (678 clock, names STATED by the builder d600ab98).
from PIL import Image, ImageDraw, ImageFont
import os, subprocess, sys, json
PLAN,OUT=sys.argv[1],sys.argv[2]
TITLE=sys.argv[3] if len(sys.argv)>3 else "The pinball scene alone, from rough pass 6 (a draft): 30 of its pictures"
plan=json.load(open(PLAN)); F=plan['out']
P=[]; i0=0; held0=None
for s in plan['segments']:
    if 'held' in s:
        if held0 is None: held0=len(range(s['from'],s['to']+1,s['step']))
    else: P.append((i0,s['n0'],s['count'])); i0+=s['count']
TOTAL=i0
def n_of(i):
    for k,(a,n0,c) in enumerate(P,1):
        if a<=i<a+c: return k,n0+6*(i-a)
ns=[n_of(i)[1] for i in range(TOTAL)]
def at(fr): # first drawn on or after
    for i,n in enumerate(ns):
        if n>=fr: return i
    return TOTAL-1
NAMES=json.loads(os.environ.get('NAMES','{"launch":66,"click1":456,"steelHit":510,"click2":534,"click3":560,"hqStrike":608,"windowsRoof":641,"drainIn":656,"pipeIn":658}'))
want={}
SHORT={('into the drain','the cut into the pipe'):'drain, cut to the pipe',('toward the drain','into the drain'):'into the drain',('windows at the roof','into the drain'):'roof, into the drain'}
def add(i,txt):
    if not 0<=i<TOTAL: return
    if i in want and want[i] and txt: want[i]=SHORT.get((want[i],txt),want[i]+', '+txt)
    elif i not in want or txt: want[i]=txt
add(at(NAMES['launch']),"the plunger's blow")
for k,w in ((1,'first'),(2,'second'),(3,'third')):
    i=at(NAMES[f'click{k}']); add(i,f"the {w} click"); add(i+1,f"after the {w} click")
add(at(NAMES['steelHit']),"the steel blow")
add(at(NAMES['hqStrike']),"strike on the tower")
a,b=at(NAMES['windowsRoof']),at(NAMES['drainIn'])
for j,i in enumerate(range(a,b)): add(i,"windows at the roof" if j==0 else "toward the drain")
add(b,"into the drain")
add(at(NAMES['pipeIn']),"the cut into the pipe")
add(TOTAL-1,"last before Thursday")
N=30; need=N-len(want); k=0
while len(want)<N and k<400:   # fill evenly
    k+=1
    for j in range(k):
        i=round((j+0.5)*TOTAL/k)
        if len(want)<N and all(abs(i-w)>1 for w in want): want[i]=""
idx=sorted(want)
B='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'; R='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
fb=ImageFont.truetype(B,18); fn=ImageFont.truetype(R,18); fh=ImageFont.truetype(B,20); fr=ImageFont.truetype(R,18)
TW,TH,LH,COLS,HEAD,FOOT=208,117,44,6,72,4
sel='+'.join(f'eq(n,{held0+i})' for i in idx)
for f in os.listdir('.'):
    if f.startswith('t') and f.endswith('.png'): os.remove(f)
subprocess.run(['ffmpeg','-v','error','-y','-i',F,'-vf',f"select='{sel}',scale={TW}:{TH}:flags=lanczos",'-vsync','0','t%02d.png'],check=True)
rows=-(-len(idx)//COLS); W=TW*COLS; H=HEAD+rows*(TH+LH)+FOOT
im=Image.new('RGB',(W,H),(244,242,236)); d=ImageDraw.Draw(im)
d.text((8,4),TITLE,font=fh,fill=(20,20,20))
d.text((8,28),"Left to right, top to bottom. Under each: its piece and n, the scene's frame (60 a second); a named",font=fr,fill=(40,40,40))
d.text((8,49),"moment is the first drawn picture on or after it. Every sixth frame, no sound. Stills cannot show motion.",font=fr,fill=(40,40,40))
for t,i in enumerate(idx):
    k,n=n_of(i); x=(t%COLS)*TW; y=HEAD+(t//COLS)*(TH+LH)
    im.paste(Image.open(f't{t+1:02d}.png').convert('RGB'),(x,y))
    d.text((x+4,y+TH),f"piece {k} · n {n}",font=fb,fill=(20,20,20))
    lab=want[i]
    while lab and d.textlength(lab,font=fn)>TW-8: lab=lab[:-1]
    if lab!=want[i]: print('LABEL CUT:',want[i],'->',lab)
    d.text((x+4,y+TH+21),lab,font=fn,fill=(20,20,20))
for c in range(1,COLS): d.line([(c*TW,HEAD),(c*TW,H-FOOT)],fill=(244,242,236),width=2)
for q in (92,88,84,80,76,72):
    im.save(OUT,quality=q,optimize=True,subsampling=0)
    if os.path.getsize(OUT)<690000: break
print(im.size, round(W*H/1e6,3),'megapixels, quality',q, os.path.getsize(OUT),'bytes;',len(idx),'tiles')
print(' | '.join(f"p{n_of(i)[0]} n{n_of(i)[1]} {want[i]}" for i in idx))
