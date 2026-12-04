import sys
sys.path.insert(0,'/home/user/workspace/scratch')
import sheetH as h
from PIL import Image, ImageDraw
WH=(236,231,221); OR=(255,170,60); FS=16; LH=19; LB=21
C=sys.argv[1]; D=sys.argv[2]; T=sys.argv[3]
def fr(f): return Image.open('AV/%s/frame-%06d-preview-draft.png'%(D,f)).convert('RGB')
def hd(f): return Image.open('AV/%shd/frame-%06d-hd-draft.png'%(D,f)).convert('RGB')
def head(lines,W):
    hl=h.headlines(lines,W,FS); return hl,len(hl)*LH+6
def put(d,hl):
    for i,(t,c) in enumerate(hl): d.text((6,i*LH+2),t,font=h.F(FS),fill=c)
def lab(d,x,y,t,w):
    assert d.textlength(t,font=h.F(16))<=w-6,(t,d.textlength(t,font=h.F(16)),w)
    d.text((x+3,y+1),t,font=h.F(16),fill=h.TAG)
TR='A trial, film only, in no film. Draft tier, %s MT, Dec 4, 2026. Join 940b6514, patch commit %s.'%(T,C)
def save(o,name):
    W,H=o.size; assert W*H<=1150000,(W,H); o.save('AV/sheet%s.png'%name,optimize=True); print(name,W,H,round(W*H/1e6,3))
def whole(name,f,title,fault,tiles,note):
    W=960; hl,y0=head([('%s. %s %s'%(name,title,TR),WH),('WORST OPEN FAULT: '+fault,OR)],W)
    H=y0+LB+540+LB+135
    o=Image.new('RGB',(W,H),h.BG); d=ImageDraw.Draw(o); put(d,hl)
    lab(d,0,y0,'%d, the whole frame at 960, one to one. %s'%(f,note),960); o.paste(fr(f),(0,y0+LB))
    y=y0+LB+540
    for i,(t,l) in enumerate(tiles):
        lab(d,i*240,y,'%d %s'%(t,l),240); o.paste(fr(t).resize((240,135),Image.LANCZOS),(i*240,y+LB))
    save(o,name)
def halves(name,title,fault,fs,notes):
    W=960; hl,y0=head([('%s. %s %s'%(name,title,TR),WH),('WORST OPEN FAULT: '+fault,OR)],W)
    rows=(len(fs)+1)//2; H=y0+rows*(270+LB)
    o=Image.new('RGB',(W,H),h.BG); d=ImageDraw.Draw(o); put(d,hl)
    for i,f in enumerate(fs):
        x=(i%2)*480; y=y0+(i//2)*(270+LB)
        lab(d,x,y,'%d at 480. %s'%(f,notes[i]),480); o.paste(fr(f).resize((480,270),Image.LANCZOS),(x,y+LB))
    save(o,name)
def press(name,fault,measured,ps):
    W=960; hl,y0=head([('%s. THE PRESS ON CONTINUE, cuts at 1,920, one to one. %s'%(name,TR),WH),('WORST OPEN FAULT: '+fault,OR),(measured,WH)],W)
    cut=(1570,945,1810,1075); rows=(len(ps)+3)//4; H=y0+rows*(130+LB)
    o=Image.new('RGB',(W,H),h.BG); d=ImageDraw.Draw(o); put(d,hl)
    for i,f in enumerate(ps):
        x=(i%4)*240; y=y0+(i//4)*(130+LB)
        lab(d,x,y,'%d%s'%(f,'  HE COMES DOWN' if f==3204 else '  THE TURN' if f==3222 else ''),240); o.paste(hd(f).crop(cut),(x,y+LB))
    save(o,name)
def walk(name,f,title,fault,cuts,note):
    W=960; hl,y0=head([('%s. %s %s'%(name,title,TR),WH),('WORST OPEN FAULT: '+fault,OR)],W)
    H=y0+LB+540+LB+135
    o=Image.new('RGB',(W,H),h.BG); d=ImageDraw.Draw(o); put(d,hl)
    lab(d,0,y0,'%d, the whole frame at 960, one to one. %s'%(f,note),960); o.paste(fr(f),(0,y0+LB))
    y=y0+LB+540
    for i,(t,(cx,cy)) in enumerate(cuts):
        x0=min(max(cx-120,0),720); y0c=min(max(cy-67,0),405)
        lab(d,i*240,y,'%d, cut at 960'%t,240); o.paste(fr(t).crop((x0,y0c,x0+240,y0c+135)),(i*240,y+LB))
    save(o,name)
if __name__=='__main__':
    whole('NV-4',2940,'THE VIEW AFTER THE SHREDDER, FIRST HOLD, MENDED: lower and nearer, 1.72 times home; the message above him, the tray and him below.','from 2984, the machine gone, the lower half is bare paper with him 6 pixels above the bottom edge (2976 to 2992); the words sit about 14 pixels under the top edge; the label Resume and the top rim are out of frame. My judgement: still below the bar as a picture.',[(2892,'from the tray'),(2904,'the message is on'),(2956,'he has trudged off'),(2984,'the machine is gone')],'Not dimmed. Words whole.')
    halves('NV-5','THE LENS GOES UNDER THE MESSAGE WITH HIM (MEASURED: the frame edge moves 2990 to 3034, stands 3034 to 3082, goes home 3082 to 3164).','the hold under the message is 0.8 second (48 frames of 60 a second); going home the frame edge passes over the heading lines (3084 to 3126). Whether the move reads is the clip, not this sheet.',[2988,3000,3014,3034,3060,3110],['He looks up','He sets out, the lens with him','Nearing','He is under it, he sags','Held','Going home; the heading comes in'])
    press('NV-6','the button itself answers with about 2 pixels (the kit travel; not my file, and no mark at the rim by the lead\'s NO). He covers three letters of Continue from 3186 to the turn. From straight above the hop hardly shows.','MEASURED at 1,920, change from picture to picture over the button: 5.5 levels at 3192, 1.8 at 3198, 1.9 at 3200, 3.3 at 3202, 19.3 at 3204: he is on the word from 3186, all but still 3196 to 3202, and comes down on 3204. In front of the button on all 20 pictures. STATED from the script: he sets out 3081 (Thursday 3120); press 3204 and turn 3222 as before. No frame added, no line moved.',list(range(3186,3226,2)))
    walk('NV-7',3150,'THE WALK HOME TO CONTINUE at 960 (asked by the critic: at a quarter he is a speck).','at home he is small (MEASURED on 3150: his white is 15 by 35 pixels at 960), his size in the kit: a small figure crossing a bare lower page for 1.3 seconds. The lens is home by 3164 so that the press is seen in the approved straight view.',[(3114,(573,404)),(3138,(612,446)),(3162,(737,480)),(3186,(830,505))],'Not dimmed. He walks to Continue, lower right.')
