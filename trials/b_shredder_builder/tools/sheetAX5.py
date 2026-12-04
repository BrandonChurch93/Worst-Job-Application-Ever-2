import sys
sys.path.insert(0,'/home/user/workspace/scratch')
import sheetH as h
from PIL import Image, ImageDraw
S=sys.argv[1]
K='/home/user/workspace/scratch/keep/'+S+'/frame-%06d-hd-draft.png'
W=1400; WH=(220,220,220); OR=(255,170,60)
head=eval(open('/home/user/workspace/scratch/headAX5.txt').read())
hl=h.headlines(head,W,10); y=len(hl)*13+8
aw,ah=280,158; bh=250; cw,ch=233,131
H=y+(ah+14)+(bh+14)+(ch+14)
o=Image.new('RGB',(W,H),h.BG); d=ImageDraw.Draw(o)
for i,(t,c) in enumerate(hl): d.text((6,i*13+4),t,font=h.F(10),fill=c)
for i,f in enumerate((2905,2907,2909,2911,2913)):
    x=i*aw
    im=Image.open(K%f).convert('RGB').crop((560,40,1200,400)).resize((aw,ah),Image.LANCZOS); o.paste(im,(x,y)); h.tag(d,x,y,'ODD %d, the mouth, 7 px for 16'%f)
d.text((4,y+ah+1),'The odd row: splinters and curled shavings over the dark of the mouth and over his arm, to the two sides of him; he is gone on 2911 and they are still in the air.',font=h.F(9),fill=h.CAP)
y+=ah+14
for j,f in enumerate((2908,2910)):
    im=Image.open(K%f).convert('RGB').crop((610,130,1110,380)); o.paste(im,(j*500,y)); h.tag(d,j*500,y,'EVEN %d, 1 px for 1 px'%f)
im=Image.open(K%2909).convert('RGB').crop((1010,225,1210,475)); o.paste(im,(1000,y)); h.tag(d,1000,y,'2909, lid east of the word, 1 for 1')
im=Image.open(K%2911).convert('RGB').crop((560,290,760,540)); o.paste(im,(1200,y)); h.tag(d,1200,y,'2911, lid west of the word, 1 for 1')
d.text((4,y+bh+1),'The even row at real size: the larger curled strips among the splinters, over the dark of the mouth and his arm.',font=h.F(9),fill=h.CAP)
d.text((1004,y+bh+1),'On the lid beside the word: the shadows of those coming down, none on the word.',font=h.F(9),fill=h.CAP)
y+=bh+14
for i,f in enumerate((2912,2914,2916,2918,2920,2922)):
    x=i*cw
    im=Image.open(K%f).convert('RGB').crop((328,0,1592,711)).resize((cw,ch),Image.LANCZOS); o.paste(im,(x,y)); h.tag(d,x,y,'%d'%f)
d.text((4,y+ch+1),'2912 to 2922, every second frame, the same cut of the frame: the flare stands to 2912 and is dead by 2921 (STATED); the glow left on 2920, 2922 is the standing light of the mouth. The lens holds to 2916, then leaves.',font=h.F(9),fill=h.CAP)
assert W*H<=1150000,(W,H,W*H)
o.save('AU/sheetAX-5.png',optimize=True); print(W,H,round(W*H/1e6,3))
