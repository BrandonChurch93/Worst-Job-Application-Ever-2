import sys
sys.path.insert(0,'/home/user/workspace/scratch')
import sheetH as h
from PIL import Image, ImageDraw
K='/home/user/workspace/scratch/keep/'
W=1140; WH=(220,220,220); OR=(255,170,60)
head=[('AW-1. TWO FRAMES ABOVE DRAFT, allowed by the Builder at 3:50 PM MT, one frame each: 2798 at the REVIEW tier (8 samples a frame) and 2912 at the FINAL tier (24 samples a frame). Drawn 4:04 to 4:06 PM MT, December 2, from the trial tree (c73385a2 over join cb4be3a6, uncommitted, switches on); the same code with the switches off is local commit 731c9613 on agent/c8s-shredder-on-wire.',WH),
      ('WORST OPEN FAULT (of the scene, not on this sheet): the moment he is lost, 2902 to 2924, is small, far and without light; the pass as a scene is below the bar.',OR),
      ('MEASURED on these pictures: 2798 at draft is two machines, at review eight machines in even steps (the lens is knocked to the view of the drag within two frames; each sample is one sharp picture). 2912 at final is one word SHREDDER with a soft edge and no comb. UNKNOWN: 2798 at the final tier (24 samples), not allowed and not drawn.',WH)]
hl=h.headlines(head,W,10); y=len(hl)*13+8
tw,th=570,321; cw,ch=380,140
H=y+(th+16)+(ch+16)+(th+16)
o=Image.new('RGB',(W,H),h.BG); d=ImageDraw.Draw(o)
for i,(t,c) in enumerate(hl): d.text((6,i*13+4),t,font=h.F(10),fill=c)
def put(p,box,x,y,w,hh,lab,cap):
    im=Image.open(p).convert('RGB')
    if box: im=im.crop(box)
    if im.size!=(w,hh): im=im.resize((w,hh),Image.LANCZOS)
    o.paste(im,(x,y)); h.tag(d,x,y,lab); d.text((x+4,y+hh+2),cap,font=h.F(9),fill=h.CAP)
put(K+'pass1/frame-002798-hd-draft.png',None,0,y,tw,th,'2798 DRAFT (the pass), whole','Two machines about 100 px apart at 960: the fault the critic named.')
put(K+'tiers/frame-002798-hd-review.png',None,tw,y,tw,th,'2798 REVIEW, whole','Eight machines in even steps: a stepped smear, not a double picture.')
y+=th+16
B=(753,439,1133,579)
put(K+'pass1/frame-002912-hd-draft.png',B,0,y,cw,ch,'2912 DRAFT, the word, 1 px for 1 px','Two words.')
put(K+'rev/frame-002912-hd-review.png',B,cw,y,cw,ch,'2912 REVIEW, the word, 1 px for 1 px','One word with a stepped smear.')
put(K+'tiers/frame-002912-hd-final.png',B,2*cw,y,cw,ch,'2912 FINAL, the word, 1 px for 1 px','One word, soft, no comb.')
y+=ch+16
put(K+'tiers/frame-002912-hd-final.png',None,0,y,tw,th,'2912 FINAL, whole','The lens on its way to the tray; the shake is still on here (it goes off in the next make).')
put(K+'tiers/frame-002798-hd-review.png',(780,759,1350,1080),tw,y,tw,th,'2798 REVIEW, the cover and its word, 1 px for 1 px','Each of the eight words is sharp: the smear is made of eight whole pictures.')
assert W*H<=1150000,(W,H)
o.save('AU/sheetAW-1.png',optimize=True); print(W,H,round(W*H/1e6,3))
