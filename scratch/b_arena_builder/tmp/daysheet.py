import sys
sys.path.insert(0,'/tmp')
from PIL import Image, ImageDraw
import numpy as np
from sheet76 import font, head, HH
tag=sys.argv[1] if len(sys.argv)>1 else 'Dy'; out=sys.argv[2] if len(sys.argv)>2 else '/tmp/c8s-arena-sheet80a.png'
A=Image.open(f'/tmp/p197-10250-{tag}.png').convert('RGB'); R=Image.open('/home/user/workspace/wjae/references/approved-002/finish-button-left.png').convert('RGB').resize((960,540),Image.LANCZOS)
J=Image.open('/tmp/p197-10250-Jp.png').convert('RGB')
a=np.asarray(A).astype(int); j=np.asarray(J).astype(int); d=np.abs(a-j).max(axis=2)
bb=d[344:419,566:753]; wb=d[76:121,545:781]
S=Image.new('RGB',(960,HH+14+1080),(16,16,18)); D=ImageDraw.Draw(S)
head(D,[f'80a THE SEAMS BY DAY AFTER THE BLAST, draft 5, SCRATCH, film only, nothing committed. Frame 10250 whole at 960 (the walk; light state: day, room light 0) over the approved picture at 960.',
 'Tree /tmp/smk = join cb4be3a6 + my smoke in work (not for judgment here) + this draft (lava/index.ts, lava/under.ts), uncommitted. The river patch is NOT in it.',
 'Narrower gap with the slabs\' pale chipped edge; melt brightest along its middle under a dark crust at its edges; hottest by the blast\'s path and where the boss fell.',
 f'MEASURED at 960 against the clean join cb4be3a6 (/tmp/pv15), the wiring helper\'s boxes: button box {int((bb>0).sum())} px differ (largest {int(bb.max())}); words box {int((wb>0).sum())} px differ (largest {int(wb.max())}). Whole frame: %d px differ.' % int((d>0).sum())])
S.paste(A,(0,HH+14)); S.paste(R,(0,HH+14+540))
for y,t in ((HH+14,'10250 DRAFT 5 of the day seams, tree /tmp/smk, day'),(HH+14+540,'APPROVED PICTURE references/approved-002/finish-button-left.png, at 960')):
    D.rectangle((0,y,len(t)*7+10,y+18),fill=(0,0,0)); D.text((4,y+2),t,font=font(11),fill=(255,220,150))
S.save(out,optimize=True); print(out,S.size,round(S.size[0]*S.size[1]/1e6,2)); print('button',int((bb>0).sum()),int(bb.max()),'words',int((wb>0).sum()),int(wb.max()),'whole',int((d>0).sum()))
