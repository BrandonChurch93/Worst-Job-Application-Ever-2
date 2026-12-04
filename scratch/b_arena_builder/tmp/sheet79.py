# Sheets of draft 7 beside the tiles: the 960 pair, real-size pairs, three frames in a row, the haze pair, his ring's cut.
import sys, os
sys.path.insert(0,'/tmp')
from PIL import Image, ImageDraw
import numpy as np
from sheet76 import font, head, HH, pair
from aftermeasure3 import load
from wzones import wcount
TREE="Tree /tmp/smk = join cb4be3a6 + the smoke's files only, uncommitted, draft 7. JOIN = clean cb4be3a6 (/tmp/pv15)."
P=lambda f,t: f'/tmp/s197-{f}-{t}.png'
def lab(d,x,y,t): d.rectangle((x,y,x+len(t)*7+10,y+18),fill=(0,0,0)); d.text((x+4,y+2),t,font=font(11),fill=(255,220,150))
def save(S,name): S.save(name,optimize=True); print(name,S.size,round(S.size[0]*S.size[1]/1e6,2))
what=sys.argv[1:] or ['pair960','real','row','haze','ring']
if 'pair960' in what:
    f=10250; A=load(f,'On'); J=load(f,'Jn'); n=int((np.abs(A-J).max(axis=2)>0).sum())
    pair('/tmp/c8s-arena-sheet79a.png',[f'79a SMOKE AFTER THE BLAST, draft 7, frame {f} of the walk, whole at 960: the join over the smoke on. Day.',
      'Tree /tmp/smk = join cb4be3a6 + the smoke files only, uncommitted. JOIN = clean cb4be3a6 (/tmp/pv15).',
      f'MEASURED: {n} px of 2,073,600 differ at 1920. The columns at the right edge are the arena helper\'s; the wreck helper\'s column is NOT here.'],f,None,side=False)
if 'real' in what:
    for L,f in zip('bcd',(10250,10310,10370)):
        A=load(f,'On'); J=load(f,'Jn'); c=(700,330,1660,870); d=np.abs(A-J).max(axis=2)[c[1]:c[3],c[0]:c[2]]
        pair(f'/tmp/c8s-arena-sheet79{L}.png',[f'79{L} SMOKE AFTER THE BLAST, draft 7, frame {f}, REAL SIZE, cut x 700 to 1660, y 330 to 870: join beside smoke on. Day. {TREE}',
          f'MEASURED in this cut: {int((d>0).sum())} px differ, {int((d>8).sum())} by more than 8 levels, largest {int(d.max())} levels.'],f,c,side=True)
if 'row' in what:
    fr=[10060,10061,10062]; W,H=640,360
    S=Image.new('RGB',(3*W,HH+14+H),(16,16,18)); d=ImageDraw.Draw(S)
    head(d,[f'79e THREE FRAMES IN A ROW across the fade of the old wisps, whole at 640. Smoke on. Storm dusk, the beam going dark. {TREE}',
      'TWO MARKS, ONE FRAME: CUE.GONE 10046 is the start of the new smoke AND the start of the old wisps\' fade (0.5 s, film only: READ in the code, the last old wisp is gone on 10076).',
      'The lens moves on these frames, so a frame-to-frame count says nothing about the wisps; this row is for the eye: does anything pop.'])
    for i,f in enumerate(fr):
        im=Image.open(P(f,'On')).convert('RGB'); S.paste(im.resize((W,H),Image.LANCZOS),(i*W,HH+14)); lab(d,i*W,HH+14,str(f))
    save(S,'/tmp/c8s-arena-sheet79e.png')
if 'haze' in what:
    f=10310; A=load(f,'On'); L=load(f,'Lo'); O=load(f,'Of')
    dl=np.abs(A-L).max(axis=2); do=np.abs(A-O).max(axis=2); r=dl[:,960:]
    print('haze: whole',int((dl>0).sum()),'right half',int((r>0).sum()),'over 2',int((r>2).sum()),'over 8',int((r>8).sum()),'largest',int(r.max()),'mean where differs',round(float(r[r>0].mean()),2) if (r>0).any() else 0)
    ys,xs=np.nonzero(r>2); print('bbox of px over 2 in right half:', (int(xs.min())+960,int(ys.min()),int(xs.max())+960,int(ys.max())) if len(xs) else None)
    print('all smoke off vs on: whole',int((do>0).sum()),'right half',int((do[:,960:]>0).sum()),'over 8',int((do[:,960:]>8).sum()),'largest',int(do[:,960:].max()))
    line=f'MEASURED right half (x 960 to 1920), low haze off against on: {int((r>0).sum())} px of 1,036,800 differ; {int((r>2).sum())} by more than 2 levels; {int((r>8).sum())} by more than 8; largest {int(r.max())} levels.'
    line2=f'All the new smoke off against on, right half: {int((do[:,960:]>0).sum())} px differ, {int((do[:,960:]>8).sum())} by more than 8 levels, largest {int(do[:,960:].max())}.'
    for Lt,tag,nm in (('f','Lo','LOW HAZE OFF (columns on)'),('g','On','LOW HAZE ON (columns on)')):
        S=Image.new('RGB',(960,HH+28+1080),(16,16,18)); d=ImageDraw.Draw(S)
        d.text((8,4),f'79{Lt} THE LOW HAZE, draft 7, frame {f}, RIGHT HALF AT REAL SIZE: {nm}. Day.',font=font(12),fill=(240,240,240))
        d.text((8,18),TREE,font=font(10),fill=(240,240,240)); d.text((8,32),line,font=font(10),fill=(255,220,150)); d.text((8,46),line2,font=font(10),fill=(255,220,150))
        d.text((8,60),'Sheet 79f and 79g are one pair (each right half is 1.04 megapixels, so they cannot stand on one sheet under the bound).',font=font(10),fill=(240,240,240))
        S.paste(Image.open(P(f,tag)).convert('RGB').crop((960,0,1920,1080)),(0,HH+28)); save(S,f'/tmp/c8s-arena-sheet79{Lt}.png')
if 'ring' in what:
    fs=[10250,10310,10370]; cells=[]
    for f in fs:
        A=load(f,'On'); J=load(f,'Jn'); w,z=wcount(A,J)
        if 'arrow' not in z: print(f,'no arrow zone'); continue
        ys,xs=np.nonzero(z['arrow']); cx,cy=int(xs.mean()),int(ys.mean()); c=(max(0,cx-155),max(0,cy-150),max(0,cx-155)+310,max(0,cy-150)+300)
        cells.append((f,c,w))
    S=Image.new('RGB',(len(cells)*640,HH+14+300+34),(16,16,18)); d=ImageDraw.Draw(S)
    head(d,[f'79h HIS RING OF 10 PX, REAL SIZE, join beside draft 7 (the Builder, 03:57Z: "0 px on the arrow himself; in his 10 px ring no strand and no edge of a strand,',
      f'the ground there at most 8 levels lighter than the join\'s"). Day. {TREE}','Zones by the wreck helper\'s rules (its mail of 03:41Z), rebuilt here.'])
    for i,(f,c,w) in enumerate(cells):
        x=i*640; S.paste(Image.open(P(f,'Jn')).convert('RGB').crop(c),(x,HH+14)); S.paste(Image.open(P(f,'On')).convert('RGB').crop(c),(x+320,HH+14))
        lab(d,x,HH+14,f'{f} JOIN'); lab(d,x+320,HH+14,f'{f} DRAFT 7')
        a=w.get('arrow'); r=w.get('arrow ring')
        d.text((x+4,HH+14+302),f'{f}: arrow {a[0]} px differ of {a[2]} (largest {a[1]}); ring: {r[0]} px over 8 levels lighter of {r[2]},',font=font(10),fill=(255,220,150))
        d.text((x+4,HH+14+316),f'largest lift {r[1]} levels. Cut x {c[0]} to {c[2]}, y {c[1]} to {c[3]}.',font=font(10),fill=(255,220,150))
        print(f,'arrow',a,'ring',r)
    save(S,'/tmp/c8s-arena-sheet79h.png')
