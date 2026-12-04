# The kept floor: 10250 whole at 960, cb4be3a6 over 7b4c3150 + the rule; counts in the wiring helper's two boxes on the three frames.
import sys
from PIL import Image, ImageDraw, ImageFont
import numpy as np
sys.path.insert(0,'/tmp')
from sheet76 import font
P=lambda f,t: f'/tmp/p197-{f}-{t}.png'
def cnt(f,a,b):
    A=np.asarray(Image.open(P(f,a)).convert('RGB')).astype(int); B=np.asarray(Image.open(P(f,b)).convert('RGB')).astype(int)
    d=np.abs(A-B).max(axis=2); bb=d[344:419,566:753]; wb=d[76:121,545:781]
    return int((bb>0).sum()),int(bb.max()),int((wb>0).sum()),int(wb.max()),int((wb>8).sum())
tagK=sys.argv[1] if len(sys.argv)>1 else 'K'; name=sys.argv[2] if len(sys.argv)>2 else '/tmp/c8s-arena-sheet81a.png'
what=sys.argv[3] if len(sys.argv)>3 else '7b4c3150 + the arena rule floorKept (uncommitted patch, /tmp/fgt)'
lines=[f'82a THE FLOOR KEPT UNDER SUBMIT AND ITS WORDS, frame 10250 of the walk, whole at 960, drawn at 960 (tier draft). Day.',
 f'TOP: clean join cb4be3a6 (/tmp/pv15). BOTTOM: {what}.',
 'MEASURED in the wiring helper\'s boxes at 960 (button x 566 to 752, y 344 to 418; words x 545 to 780, y 76 to 120), bottom against top:']
for f in (10250,10310,10370):
    try:
        b,bm,w,wm,w8=cnt(f,tagK,'Jp'); lines.append(f'{f}: button box {b} px (largest {bm} levels); words box {w} px (largest {wm} levels; {w8} px over 8 levels).')
    except Exception as e: lines.append(f'{f}: not drawn ({e})')
H=16+14*len(lines)
S=Image.new('RGB',(960,H+1080),(16,16,18)); d=ImageDraw.Draw(S)
for i,t in enumerate(lines): d.text((8,4+14*i),t,font=font(11),fill=(240,240,240) if i<3 else (255,220,150))
for k,(t,lab) in enumerate((('Jp','10250 JOIN cb4be3a6'),(tagK,'10250 '+what[:60]))):
    S.paste(Image.open(P(10250,t)).convert('RGB'),(0,H+540*k)); d.rectangle((0,H+540*k,len(lab)*7+10,H+540*k+18),fill=(0,0,0)); d.text((4,H+540*k+2),lab,font=font(11),fill=(255,220,150))
S.save(name,optimize=True); print(name,S.size,round(S.size[0]*S.size[1]/1e6,3)); print('\n'.join(lines))
