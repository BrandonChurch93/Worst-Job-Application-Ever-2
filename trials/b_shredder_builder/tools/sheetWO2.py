import sys
sys.path.insert(0,'/home/user/workspace/scratch')
import sheetH as h
from PIL import Image, ImageDraw
W=1380; WH=(236,231,221); OR=(255,170,60); FS=11; LH=14
P='AV/w1/frame-%06d-preview-draft.png'; HD='AV/w1hd/frame-%06d-hd-draft.png'; TH='AV/th-hd/frame-%06d-hd-draft.png'; ASM='/tmp/slice-1056/frames/f-%05d.png'
head=[('WO-2. THE WAY OUT OF STEP 1, what the critic asked on WO-1: the hand-over to the wide view, the press beside the press of the film as it is, the page turn beside Thursday\'s. A trial, film only, in no film. Draft tier, drawn 1:14 to 1:23 AM MT, December 4, 2026. Frames are played frames of the order of Preview 55; the film as it is stands 72 frames sooner.',WH),
 ('WORST OPEN FAULT: the hand-over (row 1): he is whole and readable in the tray on 2874, then the view goes home and from 2892 he is a tiny arrow at a small machine under the message. Below the bar, and it is the film\'s own home view, not the 72 frames. Second: the press is weak in the film as it is and the trial only gives it back: the button answers with a dip of 2 px at 1920 (1 px at 960) on the cue frame, 4 frames before he is over it, and he presses at its lower rim. I hold the way out itself at 7 at draft.',OR),
 ('MEASURED: the trial\'s 19 frames 3196 to 3232 (each second one, 1920) against the same moments of the film without the trial and the scene switches off, 3124 to 3160: not one pixel differs by more than 7 levels. The button\'s orange: box 1590,968 to 1789,1036 until the cue; 1590,968 to 1787,1034 from the cue frame (3132, trial 3204) to the turn, the same in both; he hides at most 20 in 100 of it (3136, trial 3208). The turn at 960 against Thursday\'s own pictures (head bd814772): the only pixels that differ lie in the row of steps (five then, four now); the grey smears on 3234 and 3240 and the dark bands on 3246 are in Thursday\'s 3162, 3168 and 3174 alike. Join 940b6514, commit 4c0664c0.',WH)]
hl=h.headlines(head,W,FS); y=len(hl)*LH+8
tw,th_=276,155; cw,ch=230,116; uw,uh=172,97
H=y+2*(13+th_)+2*(13+ch)+13+uh
o=Image.new('RGB',(W,H),h.BG); d=ImageDraw.Draw(o)
for i,(t,c) in enumerate(hl): d.text((6,i*LH+3),t,font=h.F(FS),fill=c)
lab=lambda x,yy,t: d.text((x+3,yy),t,font=h.F(10),fill=h.TAG)
hand=((2844,'the strips lie; the view draws back'),(2850,''),(2856,'the strips gather'),(2862,''),(2868,''),(2874,'he is whole in the tray'),(2880,'the view goes home'),(2886,''),(2892,'home, one frame before the message'),(2898,'the message stands'))
for i,(f,t) in enumerate(hand):
    x=(i%5)*tw; yy=y+(i//5)*(13+th_); lab(x,yy,('%d  %s'%(f,t)).strip())
    o.paste(Image.open(P%f).convert('RGB').resize((tw,th_),Image.LANCZOS),(x,yy+13))
y+=2*(13+th_)
box=(1575,950,1575+cw,950+ch)
for r,(src,fs,name) in enumerate(((TH,(3132,3136,3140,3146,3154,3156),'the film as it is'),(HD,(3204,3208,3212,3218,3226,3228),'the trial'))):
    for i,f in enumerate(fs):
        x=i*cw; yy=y+r*(13+ch); lab(x,yy,'%d  %s, real size'%(f,name))
        o.paste(Image.open(src%f).convert('RGB').crop(box),(x,yy+13))
y+=2*(13+ch)
turn=((P,3228,'trial'),(P,3234,'trial'),(P,3240,'trial'),(P,3246,'trial'),(ASM,3156,'Thursday'),(ASM,3162,'Thursday'),(ASM,3168,'Thursday'),(ASM,3174,'Thursday'))
for i,(src,f,name) in enumerate(turn):
    x=i*uw; lab(x,y,'%d  the turn, %s'%(f,name))
    o.paste(Image.open(src%f).convert('RGB').resize((uw,uh),Image.LANCZOS),(x,y+13))
assert W*H<=1150000,(W,H,W*H)
o.save('AV/sheetWO-2.png',optimize=True); print(W,H,round(W*H/1e6,3))
