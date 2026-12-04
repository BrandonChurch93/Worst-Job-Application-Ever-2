# Sheets of draft 7: the smoke after the blast, every twelfth frame, with the counts the Builder and the sheet critic asked for.
import sys, json, os
sys.path.insert(0,'/tmp')
from PIL import Image, ImageDraw
import numpy as np
from scipy import ndimage
from aftermeasure3 import measure, load
from wzones import wcount
from sheet76 import font, head, HH, pair
ON=sys.argv[1] if len(sys.argv)>1 else 'On'
ALL=[10046]+list(range(10056,10369,12))+[10370]
FR=[f for f in ALL if os.path.exists(f'/tmp/s197-{f}-{ON}.png') and os.path.exists(f'/tmp/s197-{f}-Jn.png')]
TREE='Tree /tmp/smk = join cb4be3a6 + the smoke\'s files only (afterblast.ts, finish.ts, one line of arena/index.ts), uncommitted. Draft.'
def one(f):
    r,t=measure(f,ON,'Jn'); A=load(f,ON); J=load(f,'Jn'); w,z=wcount(A,J); d=np.abs(A-J).max(axis=2)
    # the housing without its two outermost px on either side, where its edge is blended with the ground or the face
    if 'housing' in t:
        m=ndimage.binary_erosion(t['housing'],iterations=2); r['metal']=(int((d[m]>0).sum()), int(d[m].max()) if m.any() else 0, int(m.sum()))
    of=None
    if os.path.exists(f'/tmp/s197-{f}-Of.png'):
        O=load(f,'Of'); e=np.abs(A-O).max(axis=2); up=(A-O).max(axis=2); of={}
        for k in ('face','word','housing','letters','figure'):
            of[k]=int((e[t[k]]>0).sum()) if k in t else None
        for k,src in (('figure ring',t),('arrow ring',z),('arrow',z)):
            if k in src: of['w '+k if src is z else k]=(int((up[src[k]]>8).sum()), int(up[src[k]].max()), int((e[src[k]]>0).sum()))
    return r,w,of
def cap(r,w,of):
    g=lambda k: '-' if r.get(k) is None else str(r[k][0])
    gm=lambda k: '-' if r.get(k) is None else f"{r[k][0]} (most {r[k][1]})"
    gw=lambda k: '-' if w.get(k) is None else str(w[k][0])
    a=f"{r['frame']} vs join: face {g('face')}  word {g('word')}  housing {gm('housing')}, metal {g('metal')}  arrow {g('figure')}"
    b=f"letters vs join {gm('letters')}: old wisps gone.  Rings, px over 8 lighter: housing {g('housing ring')} letters {g('letters ring')} arrow {g('figure ring')}"
    c=f"wreck zones vs join: face {gw('face')} word {gw('word')} housing {gw('housing')} arrow {gw('arrow')} letters {gw('letters')}; rings {gw('housing ring')}/{gw('letters ring')}/{gw('arrow ring')}"
    e2=''
    if of is None: e='new smoke on vs off: not drawn for this frame'
    else:
        q=lambda k: '-' if of.get(k) is None else str(of[k])
        fr=of.get('figure ring'); wr=of.get('w arrow ring')
        e=f"NEW SMOKE on vs off: face {q('face')} word {q('word')} housing {q('housing')} letters {q('letters')} arrow {q('figure')};"
        e2=f"  his ring, px over 8 lighter: {'-' if fr is None else f'{fr[0]} (most {fr[1]})'}; by the wreck's zone {'-' if wr is None else f'{wr[0]} (most {wr[1]})'}"
    t=f"trench: {r['trench'][1]} % still under 60 levels, mean {r['trench'][2]:+} levels."
    return a,b,c,e,e2,t
def tiles(name, lines, frames, res, cols=3, tw=480, th=270):
    rows=(len(frames)+cols-1)//cols; ch=88
    S=Image.new('RGB',(cols*tw,HH+rows*(th+ch)),(16,16,18)); d=ImageDraw.Draw(S); head(d,lines)
    for i,f in enumerate(frames):
        im=Image.open(f'/tmp/s197-{f}-{ON}.png').convert('RGB').resize((tw,th),Image.LANCZOS)
        x=(i%cols)*tw; y=HH+(i//cols)*(th+ch); S.paste(im,(x,y))
        for j,t in enumerate(cap(*res[f])): d.text((x+3,y+th+2+14*j),t,font=font(8),fill=(255,220,150))
    S.save(name,optimize=True); print(name,S.size,round(S.size[0]*S.size[1]/1e6,2))
if __name__=='__main__':
    res={}
    for f in FR:
        res[f]=one(f); r,w,of=res[f]
        print(f, {k:v for k,v in r.items() if k!='boxes'}, '| W', w, '| OF', of)
    json.dump({str(k):v for k,v in res.items()}, open('/tmp/sheet78.json','w'), default=str)
    if len(sys.argv)>2 and sys.argv[2]=='nosheet': sys.exit(0)
    for n,i in enumerate(range(0,len(FR),6)):
        fr=FR[i:i+6]; L='abcde'[n]
        tiles(f'/tmp/c8s-arena-sheet78{L}.png', [
          f'78{L} SMOKE AFTER THE BLAST, draft 7, NEW SMOKE ON, every twelfth frame {fr[0]} to {fr[-1]}, whole at 480. {TREE}',
          'Blast ends CUE.GONE 10046 (beam dark by about 10065); the smoke starts and the old wisps fade from CUE.GONE. Light as the film gives it: storm dusk at GONE, day by about 10140.',
          'WHOSE SMOKE: the columns east of the button and the low streaks on the black are the arena helper\'s. The wreck helper\'s ground and its one column at the cap are NOT in this tree.'], fr, res)
