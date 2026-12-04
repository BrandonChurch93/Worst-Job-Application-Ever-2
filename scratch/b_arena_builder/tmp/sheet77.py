import sys, json, os
sys.path.insert(0,'/tmp')
from PIL import Image, ImageDraw
import numpy as np
from aftermeasure3 import measure, load
from wzones import wcount
from sheet76 import font, head, HH, pair
ON=sys.argv[1] if len(sys.argv)>1 else 'On'
FR=[f for f in [10046]+list(range(10056,10369,12))+[10370] if os.path.exists(f'/tmp/s197-{f}-{ON}.png') and os.path.exists(f'/tmp/s197-{f}-Jn.png')]
TREE='Tree /tmp/c8s-j15 = join cb4be3a6 + arena files uncommitted.'
def cap(r,w,of):
    g=lambda k: 'not in frame' if r[k] is None else str(r[k][0])
    gw=lambda k: '-' if w.get(k) is None else str(w[k][0])
    let=g('letters') if r['letters'] is None else f"{r['letters'][0]} (max {r['letters'][1]}; old wisps gone)"
    a=f"{r['frame']} vs join: face {g('face')}  word {g('word')}  housing {g('housing')}  arrow {g('figure')}  letters {let}"
    b=f"rings 10 px, px over 8 brighter: housing {g('housing ring')}  letters {g('letters ring')}  arrow {g('figure ring')}"
    c=f"wreck's zones: face {gw('face')} word {gw('word')} housing {gw('housing')} arrow {gw('arrow')} letters {gw('letters')}; rings {gw('housing ring')}/{gw('letters ring')}/{gw('arrow ring')}"
    e=f"trench: {r['trench'][1]} % still under 60, mean {r['trench'][2]:+} levels." + (f" Letters, on vs new smoke off: {of}" if of is not None else '')
    return a,b,c,e
def tiles(name, lines, frames, res, cols=3, tw=480, th=270):
    rows=(len(frames)+cols-1)//cols; ch=60
    S=Image.new('RGB',(cols*tw,HH+rows*(th+ch)),(16,16,18)); d=ImageDraw.Draw(S); head(d,lines)
    for i,f in enumerate(frames):
        im=Image.open(f'/tmp/s197-{f}-{ON}.png').convert('RGB').resize((tw,th),Image.LANCZOS)
        x=(i%cols)*tw; y=HH+(i//cols)*(th+ch); S.paste(im,(x,y))
        for j,t in enumerate(cap(*res[f])): d.text((x+4,y+th+2+14*j),t,font=font(10),fill=(255,220,150))
    S.save(name,optimize=True); print(name,S.size,round(S.size[0]*S.size[1]/1e6,2))
if __name__=='__main__':
    res={}; rows=[]
    for f in FR:
        r,t=measure(f,ON,'Jn'); A=load(f,ON); J=load(f,'Jn'); w,_=wcount(A,J); of=None
        if os.path.exists(f'/tmp/s197-{f}-Of.png') and 'letters' in t:
            O=load(f,'Of'); d=np.abs(A-O).max(axis=2); of=f"{int((d[t['letters']]>0).sum())} px"
        res[f]=(r,w,of)
        print(f, {k:v for k,v in r.items() if k!='boxes'}, r['boxes'], '| W', w, '| OF', of)
    json.dump({str(k):v for k,v in res.items()}, open('/tmp/sheet77.json','w'), default=str)
    if len(sys.argv)>2 and sys.argv[2]=='nosheet': sys.exit(0)
    for n,i in enumerate(range(0,len(FR),6)):
        fr=FR[i:i+6]; L='abcde'[n]
        tiles(f'/tmp/c8s-arena-sheet77{L}.png', [
          f'77{L} SMOKE AFTER THE BLAST, SMOKE ON ALONE, every twelfth frame {fr[0]} to {fr[-1]}, whole at 480. {TREE} Arena smoke: columns east of the button + low sheet on the black.',
          'Blast ends CUE.GONE 10046 (beam dark by about 10065). Light as the film gives it: storm dusk at GONE, day by about 10140. The wreck helper\'s ground and its one column at the cap are NOT in this tree.',
          'Under each: px changed against the clean join cb4be3a6 on the face, the word, the housing, the arrow, the letters; rings; the same by the wreck helper\'s zone rules; the trench.'], fr, res)
