import sys, json, os
sys.path.insert(0,'/tmp')
from PIL import Image, ImageDraw, ImageFont
import numpy as np
from aftermeasure3 import measure
def font(n):
    for p in ('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf','/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf'):
        try: return ImageFont.truetype(p,n)
        except Exception: pass
    return ImageFont.load_default()
FR=[f for f in [10046]+list(range(10056,10369,12))+[10370] if os.path.exists(f'/tmp/s197-{f}-On.png') and os.path.exists(f'/tmp/s197-{f}-Jn.png')]
TREE='Tree /tmp/c8s-j15 = join cb4be3a6 + arena files uncommitted.'
HH=46
def head(d, lines):
    for i,t in enumerate(lines): d.text((8,4+14*i),t,font=font(12),fill=(240,240,240))
def cap(r):
    g=lambda k: 'not in frame' if r[k] is None else str(r[k][0])
    a=f"{r['frame']} vs join: face {g('face')}  word {g('word')}  housing {g('housing')}  arrow {g('figure')}  letters {g('letters')}"
    b=f"ring 10 px, px over 8 brighter: housing {g('housing ring')}  letters {g('letters ring')}  arrow {g('figure ring')}"
    c=f"trench: {r['trench'][1]} % still under 60, mean {r['trench'][2]:+} levels"
    return a,b,c
def tiles(name, lines, frames, res, cols=3, tw=480, th=270):
    rows=(len(frames)+cols-1)//cols; ch=46
    S=Image.new('RGB',(cols*tw,HH+rows*(th+ch)),(16,16,18)); d=ImageDraw.Draw(S); head(d,lines)
    for i,f in enumerate(frames):
        im=Image.open(f'/tmp/s197-{f}-On.png').convert('RGB').resize((tw,th),Image.LANCZOS)
        x=(i%cols)*tw; y=HH+(i//cols)*(th+ch); S.paste(im,(x,y))
        for j,t in enumerate(cap(res[f])): d.text((x+4,y+th+2+14*j),t,font=font(10),fill=(255,220,150))
    S.save(name,optimize=True); print(name,S.size,round(S.size[0]*S.size[1]/1e6,2))
def pair(name, lines, f, crop, side=True, tags=('Jn','On'), labels=None):
    J=Image.open(f'/tmp/s197-{f}-{tags[0]}.png').convert('RGB'); A=Image.open(f'/tmp/s197-{f}-{tags[1]}.png').convert('RGB')
    if crop: J=J.crop(crop); A=A.crop(crop)
    else: J=J.resize((960,540),Image.LANCZOS); A=A.resize((960,540),Image.LANCZOS)
    w,h=J.size
    S=Image.new('RGB',((2*w,HH+h) if side else (w,HH+2*h)),(16,16,18)); d=ImageDraw.Draw(S); head(d,lines)
    S.paste(J,(0,HH)); S.paste(A,((w,HH) if side else (0,HH+h)))
    la,lb=labels or (f'{f} JOIN cb4be3a6 (clean, /tmp/pv15)', f'{f} SMOKE ON (/tmp/smk)')
    for (x,y),t in (((0,HH),la),(((w,HH) if side else (0,HH+h)),lb)):
        d.rectangle((x,y,x+len(t)*7+10,y+18),fill=(0,0,0)); d.text((x+4,y+2),t,font=font(11),fill=(255,220,150))
    S.save(name,optimize=True); print(name,S.size,round(S.size[0]*S.size[1]/1e6,2))
if __name__=='__main__':
    res={}
    for f in FR:
        r,_=measure(f,'On','Jn'); res[f]=r
        print({k:v for k,v in r.items() if k!='boxes'}, r['boxes'])
    json.dump({str(k):v for k,v in res.items()}, open('/tmp/sheet76.json','w'), default=str)
    for n,i in enumerate(range(0,len(FR),6)):
        fr=FR[i:i+6]; L='abcde'[n]
        tiles(f'/tmp/c8s-arena-sheet76{L}.png', [
          f'76{L} SMOKE AFTER THE BLAST, SMOKE ON ALONE, every twelfth frame {fr[0]} to {fr[-1]}, whole at 480. {TREE}',
          'Blast ends CUE.GONE 10046 (beam dark by about 10065). Room light as the film gives it: storm dusk at GONE, day by about 10140. Under each: px changed against the clean join cb4be3a6',
          'on the Submit face, its word, the housing, the arrow (figure) and the letters Click to submit; then the rings of 10 px; then the trench.'], fr, res)
