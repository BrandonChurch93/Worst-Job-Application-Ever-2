import sys
sys.path.insert(0,'/home/user/workspace/scratch')
import sheetH as h
from PIL import Image, ImageDraw
WH=(236,231,221); OR=(255,170,60); FS=16; LH=19; LS=14
C=sys.argv[1]
def hd(D,f): return Image.open('AV/%s/frame-%06d-hd-draft.png'%(D,f)).convert('RGB')
def pv(D,f): return Image.open('AV/%s/frame-%06d-preview-draft.png'%(D,f)).convert('RGB')
W=960
hl=h.headlines([('SW-6. THE SWEAT, the three small asks. A trial, film only, in no film. Draft tier, 3:15 AM MT, Dec 4, 2026. Join 940b6514, patch commit %s.'%C,WH),
 ('WORST OPEN FAULT: there is still no sweat on him and no strain in him (his body is not my file): the tug stays below the bar. The drops now fly north of his head and cross the dark rule of the panel above him.',OR),
 ('MEASURED at 1,920, with against without: the largest drop of 2754 has 73 pixels at level 235 or more, the largest of 2788 has 31 (it had none). MEASURED at 960 on every frame 2783 to 2812: 4,148 drop pixels, 16 of them on anything dark, 15 as they leave his rim (2783 to 2785) and 1 on 2800; none on his white.',WH)],W,FS)
y0=len(hl)*LH+6
H=y0+18+150+18+180+18+150+18+150
o=Image.new('RGB',(W,H),h.BG); d=ImageDraw.Draw(o)
for i,(t,c) in enumerate(hl): d.text((6,i*LH+2),t,font=h.F(FS),fill=c)
def lab(x,y,t): d.text((x+3,y),t,font=h.F(LS),fill=h.TAG)
y=y0
c1=(900,20,1220,170); c2=(600,80,920,230)
lab(0,y,'2754, a cut at 1,920'); o.paste(hd('d4',2754).crop(c1),(0,y+18))
lab(320,y,'2754 without the sweat'); o.paste(hd('c0hd',2754).crop(c1),(320,y+18))
lab(640,y,'2788, a cut at 1,920'); o.paste(hd('d4',2788).crop(c2),(640,y+18))
y+=168
t1=(1054,87,1114,147); t2=(857,94,917,154)
lab(0,y,'2754, largest drop, TRIPLED'); o.paste(hd('d4',2754).crop(t1).resize((180,180),Image.LANCZOS),(0,y+18))
lab(240,y,'2788, largest drop, TRIPLED'); o.paste(hd('d4',2788).crop(t2).resize((180,180),Image.LANCZOS),(240,y+18))
lab(480,y,'2788 without the sweat, a cut at 1,920'); o.paste(hd('c0hd',2788).crop(c2),(480,y+18))
y+=198
cut=(290,15,530,165)
for i,f in enumerate((2795,2798,2801,2804)):
    lab(i*240,y,'%d, a cut at 960'%f); o.paste(pv('d4',f).crop(cut),(i*240,y+18))
y+=168
for i,f in enumerate((2807,2810,2813,2816)):
    lab(i*240,y,'%d, a cut at 960'%f); o.paste(pv('d4',f).crop(cut),(i*240,y+18))
assert W*H<=1150000,(W,H)
o.save('AV/sheetSW-6.png',optimize=True); print('SW-6',W,H,round(W*H/1e6,3))
