# Sheet 86: pairs at real size, the plain wiring tip beside the heat tree, three places before the blast (the critic's ask on sheet 85).
import sys
from PIL import Image, ImageDraw, ImageFont
import numpy as np
F = lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', s)
S='/home/user/workspace/wja-scratch/c8/wreck/s47/'
OUT=sys.argv[1]
L=lambda d,f: np.asarray(Image.open(S+d+'/f%d.png'%f).convert('RGB')).astype(int)
CUTS=[(8244,(0,150),'the worst box on 8244: by the pillar on the left, 18 frames into the slam'),(9640,(40,270),'the worst two boxes on 9640: low left, after the fall'),(8236,(480,120),'the first box on 8236 (x 877, y 286) and the second (x 759, y 177): no piece unlike here')]
TW=480; TH=270; LAB=24
heads=['WRECK sheet 86 - PAIRS AT REAL SIZE before the blast (the critic on sheet 85): left the PLAIN wiring tip f292120d, right the HEAT TREE (the tip with wreck\'s wounds, SLAM_REWORK off, FALL_STEER off).',
 'Draft, drawn at 960x540; each tile a cut of 480x270 film px, 1 film px = 1 px. Nothing drawn on the tiles. Counts in film px inside the cut. NOT committed. Not asked to be taken: for the Builder\'s order.']
rows=[]
for f,(x0,y0),what in CUTS:
    a=L('p0',f); b=L('p1',f); d=np.abs(a-b).max(axis=2)[y0:y0+TH,x0:x0+TW]
    rows.append((f,x0,y0,what,a[y0:y0+TH,x0:x0+TW],b[y0:y0+TH,x0:x0+TW],int((d>0).sum()),int((d>8).sum()),int((d>40).sum())))
W=2*TW; top=3+11*len(heads)
Sx=Image.new('RGB',(W, top+len(rows)*(TH+LAB)),(18,18,20)); dr=ImageDraw.Draw(Sx)
for i,h in enumerate(heads):
    assert dr.textlength(h,font=F(9))<W-8,(dr.textlength(h,font=F(9)),h)
    dr.text((5,2+11*i),h,font=F(9),fill=(235,235,235))
for i,(f,x0,y0,what,a,b,n0,n8,n40) in enumerate(rows):
    y=top+i*(TH+LAB)
    l1='FILE FRAME %d, cut x %d-%d, y %d-%d, real size, draft: %s.'%(f,x0,x0+TW,y0,y0+TH,what)
    l2='LEFT the plain tip. RIGHT the heat tree. In this cut %s film px differ, %s over 8 levels, %s over 40.'%(format(n0,','),format(n8,','),format(n40,','))
    for k,l in enumerate((l1,l2)):
        assert dr.textlength(l,font=F(9))<W-8,(dr.textlength(l,font=F(9)),l)
        dr.text((5,y+1+11*k),l,font=F(9),fill=(255,235,0) if k==0 else (235,235,235))
    Sx.paste(Image.fromarray(a.astype(np.uint8)),(0,y+LAB)); Sx.paste(Image.fromarray(b.astype(np.uint8)),(TW,y+LAB))
    print(l1); print(l2)
Sx.save(OUT); print(OUT,Sx.size,round(Sx.size[0]*Sx.size[1]/1e6,3),'MP')
