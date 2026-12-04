import sys
sys.path.insert(0,'/home/user/workspace/scratch')
import sheetH as h
from PIL import Image, ImageDraw
P='/home/user/workspace/scratch/AV/w1/frame-%06d-preview-draft.png'
HD='/home/user/workspace/scratch/AV/w1hd/frame-%06d-hd-draft.png'
TH='/tmp/slice-1056/frames/f-%05d.png'
W=1398; WH=(220,220,220); OR=(255,170,60)
head=[('WO-1. THE WAY OUT OF STEP 1: 72 film-only frames at its end, the press on Continue back, Line 3 later. A TRIAL, in no film. DRAFT tier (2 samples a frame). Drawn 12:53 to 1:00 AM MT, December 4, 2026. Join: 940b6514 (the laid sum). My commit: 636e7266 on wip/b_shredder_builder holds the trial as patches (way-out md5 1c53d147); the pictures are of the trial tree: 940b6514 + that patch + the four scene switches ON + the order of Preview 55 (Step 2 out, light opening, row of four spaced). Frame numbers are PLAYED frames of that order.',WH),
 ('WORST OPEN FAULT ON THIS SHEET: after the message the wide view still holds a small machine with a tiny arrow for 1.3 s (2893 to 2970), and the machine turns dark grey for about 4 frames before it is gone (tile 2976); the same dark frames are in Thursday\'s film on 2904 to 2907 (MEASURED there), so the trial did not make them and does not mend them. Second: Line 3\'s caption is not in a helper\'s draw, so its start on 2938 is MEASURED on the cut list and not seen here. Below the bar? The way out itself (the press, the turn) I hold at 7 at draft; the wide view after the message is below the bar and stays on my list.',OR),
 ('MEASURED on the cut list of the build, without the trial and with it: step 1 2,124 frames, then 2,196; the last of him gone 2783, then 2855; message 2822, then 2893; Line 3 starts 2820, then 2938; press on Continue 3131 (lost when the scene switches are on without the way out), then 3203; page turn 3150, then 3222; step 1 ends 3179, then 3251; every later frame of the film 72 later (film 13,924 frames, then 13,996). The message stands 5.467 s before the page turns (the 5.4 s rule of tests/b-resume.test.ts holds, not lowered; 4.267 s with the scene switches on and no way out): MEASURED by that test, committed order, 1:04 AM MT.',WH)]
hl=h.headlines(head,W,10); y=len(hl)*13+8
aw,ah=233,131; bh=150
H=y+(ah+14)+(bh+14)+(ah+14)+(ah+14)
o=Image.new('RGB',(W,H),h.BG); d=ImageDraw.Draw(o)
for i,(t,c) in enumerate(hl): d.text((6,i*13+4),t,font=h.F(10),fill=c)
def row(fs,src,y,labels=None):
    for i,f in enumerate(fs):
        im=Image.open(src%f).convert('RGB').resize((aw,ah),Image.LANCZOS); o.paste(im,(i*aw,y)); h.tag(d,i*aw,y,labels[i] if labels else '%d'%f)
row((2898,2940,3066,3132,3204,3222),P,y)
d.text((4,y+ah+1),'AFTER THE MESSAGE (it stands from 2893): the wide view with the machine; 2940, two frames into Line 3; he goes up to the message, then down to Continue; he reaches it on 3204; 3222 is the frame the page turn starts on.',font=h.F(9),fill=h.CAP)
y+=ah+14
for i,f in enumerate((3204,3208,3212,3218,3226,3228)):
    im=Image.open(HD%f).convert('RGB').crop((1560,925,1560+aw,925+bh)); o.paste(im,(i*aw,y)); h.tag(d,i*aw,y,'%d, real size (1920)'%f)
d.text((4,y+bh+1),'THE PRESS ON CONTINUE AT REAL SIZE: the cue of the press falls on 3203 (cut list); in the pictures he is over the button from 3206, down on it 3216 to 3224, and leaves; in front of the button on every frame drawn (3196 to 3232, every second one).',font=h.F(9),fill=h.CAP)
y+=bh+14
row((3228,3234,3240,3246),P,y)
for j,(f,t) in enumerate(((3132,'THURSDAY 3132: pressed (press on 3131)'),(3150,'THURSDAY 3150: the page turns'))):
    im=Image.open(TH%f).convert('RGB').resize((aw,ah),Image.LANCZOS); o.paste(im,((4+j)*aw,y)); h.tag(d,(4+j)*aw,y,t)
d.text((4,y+ah+1),'THE PAGE TURN with the trial (it starts on 3222). Last two: the same two moments in Thursday\'s draw (head bd814772, the scene switches off, row of five), 72 frames sooner.',font=h.F(9),fill=h.CAP)
y+=ah+14
row((2412,2556,2700,2754,2790,2826),P,y)
d.text((4,y+ah+1),'THE TUG WITH THE BORDERS ON (resume to 2405, tug 2406 to 2846, shredded from 2847): the pictures of the scene are as in the trial clip; the borders move the beats, not the acting.',font=h.F(9),fill=h.CAP)
assert W*H<=1150000,(W,H,W*H)
o.save('AV/sheetWO-1.png',optimize=True); print(W,H,round(W*H/1e6,3))
