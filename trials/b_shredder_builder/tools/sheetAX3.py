import sys
sys.path.insert(0,'/home/user/workspace/scratch')
import sheetH as h
from PIL import Image, ImageDraw
S=sys.argv[1]
K='/home/user/workspace/scratch/keep/'+S+'/frame-%06d-hd-draft.png'
W=1400; WH=(220,220,220); OR=(255,170,60)
head=eval(open('/home/user/workspace/scratch/headAX3.txt').read())
hl=h.headlines(head,W,10); y=len(hl)*13+8
aw,ah=200,126; bw,bh=150,169
H=y+2*(ah+14)+2*(bh+14)
o=Image.new('RGB',(W,H),h.BG); d=ImageDraw.Draw(o)
for i,(t,c) in enumerate(hl): d.text((6,i*13+4),t,font=h.F(10),fill=c)
capA={2901:'tipped up, whole',2902:'',2903:'a third in: the cutters catch, he jerks',2904:'held by both arms',2905:'the west hand is torn off',2906:'two thirds in',2907:'two thirds in',2908:'',2909:'the last of him: his point',2910:'the last of him: his point',2911:'gone; the east hand holds',2912:''}
for i,f in enumerate(range(2901,2913)):
    x=(i%6)*aw; yy=y+(i//6)*(ah+14)
    im=Image.open(K%f).convert('RGB').crop((400,20,1240,548)).resize((aw,ah),Image.LANCZOS); o.paste(im,(x,yy)); h.tag(d,x,yy,'EVERY FRAME  %d'%f)
    d.text((x+4,yy+ah+1),capA[f],font=h.F(9),fill=h.CAP)
for j,f in enumerate((2909,2910)):
    im=Image.open(K%f).convert('RGB').crop((740,200,940,326)); o.paste(im,(1200,y+j*(ah+14))); h.tag(d,1200,y+j*(ah+14),'%d, 1 px for 1 px'%f)
    d.text((1204,y+j*(ah+14)+ah+1),'the last of him, his point',font=h.F(9),fill=h.CAP)
y+=2*(ah+14)
for r,(row,name) in enumerate((([2900,2902,2904,2906,2908,2910,2912],'AS THURSDAY, EVEN'),([2901,2903,2905,2907,2909,2911,2913],'AS THURSDAY, ODD'))):
    for i,f in enumerate(row):
        x=i*bw; yy=y+r*(bh+14)
        im=Image.open(K%f).convert('RGB').crop((360,0,1280,1035)).resize((bw,bh),Image.LANCZOS); o.paste(im,(x,yy)); h.tag(d,x,yy,'%s  %d'%(name if i==0 else '',f))
    ls=h.wrap(('Every second frame from 2900: whole, tipped up, a third in, two thirds in, a little more, his point, gone.' if r==0 else 'Every second frame from 2901: whole, a third in, going, two thirds in, his point, gone, the hand holds. His strips below are whole on 2911.'),W-7*bw-10,9)
    for j,l in enumerate(ls): d.text((7*bw+6,yy+bh-len(ls)*12+j*12),l,font=h.F(9),fill=h.CAP)
    f,box=((2903,(600,165,950,295)),(2907,(690,190,1040,320)))[r]
    im=Image.open(K%f).convert('RGB').crop(box); o.paste(im,(7*bw,yy)); h.tag(d,7*bw,yy,'%d, 1 px for 1 px'%f)
y+=2*(bh+14)
assert W*H<=1150000,(W,H,W*H)
o.save('AU/sheetAX-3.png',optimize=True); print(W,H,round(W*H/1e6,3))
