import sys
sys.path.insert(0,'/home/user/workspace/scratch')
import sheetH as h
from PIL import Image, ImageDraw
S=sys.argv[1]
K='/home/user/workspace/scratch/keep/'+S+'/frame-%06d-hd-draft.png'
KK='/home/user/workspace/scratch/keep/%s/frame-%%06d-hd-draft.png'
W=1400; WH=(220,220,220); OR=(255,170,60)
head=eval(open('/home/user/workspace/scratch/headAX6.txt').read())
hl=h.headlines(head,W,10); y=len(hl)*13+8
aw,ah=233,131; bh=180
H=y+(ah+14)+(bh+14)+(ah+14)+(bh+14)
o=Image.new('RGB',(W,H),h.BG); d=ImageDraw.Draw(o)
for i,(t,c) in enumerate(hl): d.text((6,i*13+4),t,font=h.F(10),fill=c)
for i,f in enumerate((2833,2835,2837,2840,2842,2846)):
    x=i*aw
    im=Image.open(K%f).convert('RGB').crop((400,0,1360,540)).resize((aw,ah),Image.LANCZOS); o.paste(im,(x,y)); h.tag(d,x,y,'%d'%f)
d.text((4,y+ah+1),'BLOW 2 (it lands on 2831 and jerks him east): the west hand is torn off, trails, hangs and catches lower; the drops leave him to the east.',font=h.F(9),fill=h.CAP)
y+=ah+14
for j,f in enumerate((2833,2835,2837)):
    im=Image.open(K%f).convert('RGB').crop((480,200,720,380)); o.paste(im,(j*240,y)); h.tag(d,j*240,y,'%d, west hand, 1 for 1'%f)
for j,(S2,f) in enumerate((('j4',2837),('j3',2837))):
    im=Image.open((KK%S2)%f).convert('RGB').crop((930,75,1156,255)); o.paste(im,(720+j*226,y)); h.tag(d,720+j*226,y,'%d, drops %s, 1 for 1'%(f,'A' if S2=='j4' else 'B'))
for j,S2 in enumerate(('j4','j3')):
    im=Image.open((KK%S2)%2837).convert('RGB').crop((900,70,1356,250)).resize((228,90),Image.LANCZOS); o.paste(im,(1172,y+j*90)); h.tag(d,1172,y+j*90,'2837, %s at 960 (Thursday size)'%('A' if S2=='j4' else 'B'))
d.text((4,y+bh+1),'The west hand at real size: loose, fingers together, trailing behind the wrist, seen the thin way.',font=h.F(9),fill=h.CAP)
d.text((724,y+bh+1),'The same frame twice: A, the drops 6 to 20 px as asked; B, the same drops twice as large. Right: both at the film size of Thursday.',font=h.F(9),fill=h.CAP)
y+=bh+14
for i,f in enumerate((2867,2868,2870,2872,2876)):
    x=i*aw
    im=Image.open(K%f).convert('RGB').crop((400,0,1360,540)).resize((aw,ah),Image.LANCZOS); o.paste(im,(x,y)); h.tag(d,x,y,'%d'%f)
im=Image.open(K%2844).convert('RGB').crop((400,0,1360,540)).resize((aw,ah),Image.LANCZOS); o.paste(im,(5*aw,y)); h.tag(d,5*aw,y,'2844, between blows')
d.text((4,y+ah+1),'BLOW 3 (it lands on 2867 and jerks him west): both hands torn off; the drops leave him to the west. Last tile: between the blows, one or two in the air.',font=h.F(9),fill=h.CAP)
y+=ah+14
for j,(S2,f,box) in enumerate((('j4',2870,(560,75,840,255)),('j4',2872,(560,75,840,255)),('j3',2870,(560,75,840,255)),('j3',2872,(560,75,840,255)),('j4',2840,(930,75,1210,255)))):
    im=Image.open((KK%S2)%f).convert('RGB').crop(box); o.paste(im,(j*280,y)); h.tag(d,j*280,y,'%d, %s, 1 for 1'%(f,'A' if S2=='j4' else 'B'))
d.text((4,y+bh+1),'Blow 3 at real size, west of his head: A on 2870 and 2872, then B on the same frames. Last: A on 2840, east of his head, nine frames after blow 2.',font=h.F(9),fill=h.CAP)
assert W*H<=1150000,(W,H,W*H)
o.save('AU/sheetAX-6.png',optimize=True); print(W,H,round(W*H/1e6,3))
