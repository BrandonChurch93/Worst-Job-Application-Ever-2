import sys
sys.path.insert(0,'/home/user/workspace/scratch')
import sheetH as h
from PIL import Image, ImageDraw
S=sys.argv[1]
K='/home/user/workspace/scratch/keep/'+S+'/frame-%06d-hd-draft.png'
W=1400; WH=(220,220,220); OR=(255,170,60)
head=eval(open('/home/user/workspace/scratch/headAX4.txt').read())
hl=h.headlines(head,W,10); y=len(hl)*13+8
aw,ah=280,262; bh=250; cw,ch=116,100
H=y+(ah+26)+(bh+14)+(ch+14)
o=Image.new('RGB',(W,H),h.BG); d=ImageDraw.Draw(o)
for i,(t,c) in enumerate(hl): d.text((6,i*13+4),t,font=h.F(10),fill=c)
capA={2900:'whole above; below, what the cutters have had: tail and lower barbs, cut flat at the edge',2903:'a third in; below, more of the head',2906:'two thirds in',2909:'the last of him, his point; below, all but the point',2911:'gone; below he is whole and has dropped into the tray'}
for i,f in enumerate((2900,2903,2906,2909,2911)):
    x=i*aw
    im=Image.open(K%f).convert('RGB').crop((280,0,1400,1048)).resize((aw,ah),Image.LANCZOS); o.paste(im,(x,y)); h.tag(d,x,y,'%d, the whole height of the frame'%f)
    ls=h.wrap(capA[f],aw-8,9)
    assert len(ls)<=2,(f,ls)
    for j,l in enumerate(ls): d.text((x+4,y+ah+1+j*12),l,font=h.F(9),fill=h.CAP)
y+=ah+26
for j,f in enumerate((2909,2910)):
    im=Image.open(K%f).convert('RGB').crop((700,150,1100,400)); o.paste(im,(j*400,y)); h.tag(d,j*400,y,'%d, 1 px for 1 px'%f)
for j,f in enumerate((2900,2906)):
    im=Image.open(K%f).convert('RGB').crop((620,565,1020,898)).resize((300,250),Image.LANCZOS); o.paste(im,(800+j*300,y)); h.tag(d,800+j*300,y,'%d, the tray, 3 px for 4'%f)
d.text((4,y+bh+1),'His point on both parities: lit, white, the blocks beside it in his shade and amber, the mouth lit behind.',font=h.F(9),fill=h.CAP)
d.text((804,y+bh+1),'Under the cover: only what has gone in above, tail first, cut flat at the edge.',font=h.F(9),fill=h.CAP)
y+=bh+14
for i,f in enumerate([2902,2904,2906,2908,2910,2912,2901,2903,2905,2907,2909,2911]):
    x=i*cw+(8 if i>=6 else 0)
    im=Image.open(K%f).convert('RGB').crop((500,0,1200,603)).resize((cw,ch),Image.LANCZOS); o.paste(im,(x,y)); h.tag(d,x,y,('EVEN %d' if i<6 else 'ODD %d')%f)
d.text((4,y+ch+1),'As Thursday, every second frame: the even row 2902 to 2912, then the odd row 2901 to 2911.',font=h.F(9),fill=h.CAP)
assert W*H<=1150000,(W,H,W*H)
o.save('AU/sheetAX-4.png',optimize=True); print(W,H,round(W*H/1e6,3))
