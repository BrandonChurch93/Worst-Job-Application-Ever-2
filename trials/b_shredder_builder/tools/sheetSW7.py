import sys
sys.path.insert(0,'/home/user/workspace/scratch')
import sheetH as h
from PIL import Image, ImageDraw
WH=(236,231,221); OR=(255,170,60); FS=16; LH=19; LB=21
C=sys.argv[1]; T=sys.argv[2]
def hd(D,f): return Image.open('AV/%s/frame-%06d-hd-draft.png'%(D,f)).convert('RGB')
def pv(D,f): return Image.open('AV/%s/frame-%06d-preview-draft.png'%(D,f)).convert('RGB')
W=960
hl=h.headlines([('SW-7. THE SWEAT: the white point as a small glint; labels 16. A trial, film only, in no film. Draft tier, %s MT, Dec 4, 2026. Join 940b6514, patch commit %s.'%(T,C),WH),
 ('WORST OPEN FAULT: there is still no sweat on him and no strain in him (his body is not my file): the tug stays below the bar. From 2804 to the end of the pull he is dry. On 2750 to 2763 the drops cross the dark rule of the panel. The glint is 3 to 6 pixels across at 1,920, so at 960 it is a pixel or two.',OR),
 ('MEASURED at 1,920, with against without, pixels at level 235 or more in each mark: 2754: 36, 0, 0, 25, 27 (were 114, 73, 4, 46, 61); 2788: 108, 0, 16, 6 (were 193, 31, 29, 21). Three marks have a paler glint with no pixel at 235 (brightest 230, 222, 234). MEASURED at 960 on every frame 2795 to 2816: 885 drop pixels, 1 on anything dark (2800), none on his white.',WH)],W,FS)
y0=len(hl)*LH+6
H=y0+LB+150+LB+180+LB+150+LB+150
o=Image.new('RGB',(W,H),h.BG); d=ImageDraw.Draw(o)
for i,(t,c) in enumerate(hl): d.text((6,i*LH+2),t,font=h.F(FS),fill=c)
def lab(x,y,t,w):
    assert d.textlength(t,font=h.F(16))<=w-6,(t,d.textlength(t,font=h.F(16)),w)
    d.text((x+3,y+1),t,font=h.F(16),fill=h.TAG)
y=y0
c1=(900,20,1220,170); c2=(600,80,920,230)
lab(0,y,'2754, a cut at 1,920',320); o.paste(hd('d6',2754).crop(c1),(0,y+LB))
lab(320,y,'2754 without the sweat',320); o.paste(hd('c0hd',2754).crop(c1),(320,y+LB))
lab(640,y,'2788, a cut at 1,920',320); o.paste(hd('d6',2788).crop(c2),(640,y+LB))
y+=150+LB
t1=(1054,87,1114,147); t2=(857,94,917,154)
for i,(D,f,t,l) in enumerate((('d6',2754,t1,'2754 TRIPLED, now'),('d4',2754,t1,'2754 TRIPLED, as in SW-6'),('d6',2788,t2,'2788 TRIPLED, now'),('d4',2788,t2,'2788 TRIPLED, as in SW-6'))):
    lab(i*240,y,l,240); o.paste(hd(D,f).crop(t).resize((180,180),Image.LANCZOS),(i*240,y+LB))
y+=180+LB
cut=(290,15,530,165)
for i,f in enumerate((2795,2798,2801,2804)):
    lab(i*240,y,'%d, a cut at 960'%f,240); o.paste(pv('d6',f).crop(cut),(i*240,y+LB))
y+=150+LB
for i,f in enumerate((2807,2810,2813,2816)):
    lab(i*240,y,'%d, a cut at 960'%f,240); o.paste(pv('d6',f).crop(cut),(i*240,y+LB))
assert W*H<=1150000,(W,H)
o.save('AV/sheetSW-7.png',optimize=True); print('SW-7',W,H,round(W*H/1e6,3))
