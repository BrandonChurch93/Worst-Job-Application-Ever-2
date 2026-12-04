import sys
sys.path.insert(0,'/home/user/workspace/scratch')
import sheetH as h
from PIL import Image, ImageDraw
K='/home/user/workspace/scratch/keep/e8/frame-%06d-hd-draft.png'
W=1400; WH=(220,220,220); OR=(255,170,60)
head=[('AX-1. THE MOMENT HE IS LOST, fifth make, DRAFT tier (2 samples a frame), 2901 to 2936. Drawn 5:44 to 5:51 PM MT, December 2, FROM THE TRIAL TREE (c73385a2 over join cb4be3a6, uncommitted, the switches on, with the acting helper\'s arms-elbow md5 446ac06d lying in it); the last commit is 731c9613 (switches off) and holds none of this. Film only, behind the switch; 0 frames added; no lens key on 2800 to 2902 changed.',WH),
      ('WORST OPEN FAULT ON THIS SHEET: he goes from whole (2901) to gone (2904) in three frames, and 2903 is the one frame that shows him half in; the eye may get the flare and the hand and not him. Below the bar until the critic says the moment reads. Second: the white bits thrown up by the last pull stand by the mouth on 2904 to 2912 and move little.',OR),
      ('WHAT IS NEW AGAINST THE PASS: the lens stays on the mouth at the size of the drag until 2912 (it left at 2907 before); the cutters glow from below, so the mouth is lit when he is gone; the east hand keeps its hold on the block from 2904 to 2913 and is whipped in by 2916; none of him shows on the tray under the cover while he goes; drops of sweat fly from his head (2901, 2902).',WH),
      ('MEASURED on these frames, width of the orange lip in px at 1920: 637 held to 2912, then each two frames less by 6, 26, 52, 68, 66, 53, 41, 30, 20, 14, 8, 2, at rest 251 on 2936 (one ease, no jump). STATED: the message stays at 2978 and Line 3 at 3022 with the switch on. UNKNOWN: how it plays in motion; no clip is made at draft. Disk 5635 MB free on the draw mount after the make.',WH)]
hl=h.headlines(head,W,10); y=len(hl)*13+8
cw,ch=350,220; tw,th=280,158
H=y+2*(ch+28)+(th+28)
o=Image.new('RGB',(W,H),h.BG); d=ImageDraw.Draw(o)
for i,(t,c) in enumerate(hl): d.text((6,i*13+4),t,font=h.F(10),fill=c)
def put(f,box,x,y,w,hh,lab,cap):
    im=Image.open(K%f).convert('RGB')
    if box: im=im.crop(box)
    if im.size!=(w,hh): im=im.resize((w,hh),Image.LANCZOS)
    o.paste(im,(x,y)); h.tag(d,x,y,lab)
    ls=h.wrap(cap,w,9); assert len(ls)<=2,(f,ls)
    for j,l in enumerate(ls): d.text((x+4,y+hh+2+j*12),l,font=h.F(9),fill=h.CAP)
B=(400,20,1240,548)
A=[(2901,'Braced, both hands on the blocks, sweat flying; the last pull begins.'),(2902,'The flare of the last pull; he is still whole, smeared by the knock.'),(2903,'Half in, tipped up; the west hand goes down with him.'),(2904,'Gone. The east hand still holds the block.')]
for i,(f,c) in enumerate(A): put(f,B,i*cw,y,cw,ch,'%d, the mouth, 840 px shown at 350'%f,c)
y+=ch+28
A=[(2906,'The east arm runs from the cutters to its hold on the block.'),(2910,'Held; the white bits by the mouth still stand (second fault).'),(2914,'The lens has begun to leave; the arm is thin and long.'),(2916,'The hand is torn off the block and is in the mouth.')]
for i,(f,c) in enumerate(A): put(f,B,i*cw,y,cw,ch,'%d, the mouth, 840 px shown at 350'%f,c)
y+=ch+28
A=[(2912,None,'2912 whole: the last frame of the near lens.'),(2920,None,'2920: the fastest lens step; the discs still read as squares.'),(2928,None,'2928 whole.'),(2936,None,'2936 whole: at rest over the tray; his strips lie in his shape.'),(2912,(640,150,920,308),'The cutters, real size: steel discs over the glow.')]
for i,(f,b,c) in enumerate(A): put(f,b,i*tw,y,tw,th,('%d whole at 280'%f) if not b else '2912, 1 px for 1 px',c)
assert W*H<=1150000,(W,H)
o.save('AU/sheetAX-1.png',optimize=True); print(W,H,round(W*H/1e6,3))
