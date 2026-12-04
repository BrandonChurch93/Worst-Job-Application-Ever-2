import sys
sys.path.insert(0,'/home/user/workspace/scratch')
import sheetH as h
from PIL import Image, ImageDraw
B='/home/user/workspace/scratch/AV/b/frame-%06d-hd-draft.png'
BIG='/home/user/workspace/scratch/AV/big/frame-%06d-hd-draft.png'
W=1400; WH=(220,220,220); OR=(255,170,60)
head=[('SW-1. THE SWEAT OF THE TUG AS DROPS THAT LEAVE HIM (row 87), size B as you ruled. A TRIAL, film only, in no film. DRAFT tier (2 samples a frame). Drawn 12:39 to 12:49 AM MT, December 4, 2026. Join: 940b6514. My commit: 636e7266 on wip/b_shredder_builder holds it as a patch (md5 e4357ab7) on shreds.ts alone; the pictures are of the trial tree, the four scene switches ON, before the way out was laid. Frames are PLAYED frames of the order of Preview 55 (the film frame of the committed order is 84 more).',WH),
 ('WORST OPEN FAULT ON THIS SHEET: at 960 a drop is 5 to 16 px and reads as a speck, not as sweat, on the whole frame; only the real-size cuts show the drop shape. Second: on blow 3 the count of marks in the air is 3 on 2786, 7 on 2788, 4 on 2790 and 2792, 5 on 2794, 6 on 2796 (MEASURED by a count of pale blue marks 9 px and over, each second frame); so four to six holds from 2788 on and not on the first frame after the blow; some are over the arm, not clear of him. Third: there is still no sweat ON him and no strain in his body; that is the acting helper\'s file and is not built. Below the bar? At 1920 I hold the drops at 7; at 960 below the bar.',OR),
 ('MEASURED: the largest single drop is 32 px at 1920 (cap 40); marks wider than that are two drops touching (2758). STATED from the code: one drop every 8 frames from played 2724, to one side and the other by turns; at each blow (2714, 2747, 2783) a burst of 5, 6 and 8 drops, most of them the way of the jerk. Changed from the last sheet (AX-6): blow 2 throws 6 (was 5), blow 3 throws 8 (was 5), to reach the four to six you asked. Last tile: the same frame a third larger than B (largest 38 px), not asked for, shown only so the choice is seen.',WH)]
hl=h.headlines(head,W,10); y=len(hl)*13+8
bw,bh=233,150
H=y+540+14+bh+14
o=Image.new('RGB',(W,H),h.BG); d=ImageDraw.Draw(o)
for i,(t,c) in enumerate(hl): d.text((6,i*13+4),t,font=h.F(10),fill=c)
im=Image.open(B%2872).convert('RGB')
o.paste(im.resize((960,540),Image.LANCZOS),(0,y)); h.tag(d,0,y,'played 2788 (blow 3 lands on 2783), whole, at 960')
o.paste(im.crop((560,110,1000,378)),(960,y)); h.tag(d,960,y,'2788, real size (1920): west of his head')
im2=Image.open(B%2880).convert('RGB')
o.paste(im2.crop((440,160,880,428)),(960,y+272)); h.tag(d,960,y+272,'2796, real size (1920): the drops fall west')
d.text((4,y+541),'Blow 3 jerks him west: whole frame at the size of Thursday\'s film, and two real-size cuts.',font=h.F(9),fill=h.CAP)
y+=540+14
cuts=((B,2804,(560,20),'2720, after blow 1'),(B,2812,(460,60),'2728, single drops'),(B,2838,(930,90),'2754, blow 2 (east)'),(B,2842,(960,80),'2758, blow 2'),(B,2874,(640,130),'2790, blow 3'),(BIG,2872,(620,130),'2788, a third LARGER than B'))
for i,(src,f,(cx,cy),lab) in enumerate(cuts):
    c=Image.open(src%f).convert('RGB').crop((cx,cy,cx+bw,cy+bh)); o.paste(c,(i*bw,y)); h.tag(d,i*bw,y,lab+', real size')
d.text((4,y+bh+1),'Real-size cuts (1920) through the tug: after blow 1, between the blows, blow 2 to the east, blow 3 to the west. Each drop: clear, pale, one white point, a dark blue lower edge; none lies on him.',font=h.F(9),fill=h.CAP)
assert W*H<=1150000,(W,H,W*H)
o.save('AV/sheetSW-1.png',optimize=True); print(W,H,round(W*H/1e6,3))
