import sys
sys.path.insert(0,'/home/user/workspace/scratch')
import sheetH as h
from PIL import Image, ImageDraw
WH=(236,231,221); OR=(255,170,60); FS=16; LH=19; LS=14
C=sys.argv[1]; D=sys.argv[2]
def fr(f): return Image.open('AV/%s/frame-%06d-preview-draft.png'%(D,f)).convert('RGB')
def hd(f): return Image.open('AV/%shd/frame-%06d-hd-draft.png'%(D,f)).convert('RGB')
def head(lines,W):
    hl=h.headlines(lines,W,FS); return hl,len(hl)*LH+6
def put(d,hl):
    for i,(t,c) in enumerate(hl): d.text((6,i*LH+2),t,font=h.F(FS),fill=c)
def lab(d,x,y,t): d.text((x+3,y),t,font=h.F(LS),fill=h.TAG)
TR='A trial, film only, in no film. Draft tier, 2:29 AM MT, Dec 4, 2026. Join 940b6514, patch commit %s.'%C
def whole(name,f,title,fault,tiles,note):
    W=960
    hl,y0=head([('%s. %s %s'%(name,title,TR),WH),('WORST OPEN FAULT: '+fault,OR)],W)
    H=y0+18+540+18+135
    o=Image.new('RGB',(W,H),h.BG); d=ImageDraw.Draw(o); put(d,hl)
    lab(d,0,y0,'%d, the whole frame at 960, one to one. %s'%(f,note)); o.paste(fr(f),(0,y0+18))
    y=y0+18+540
    for i,(t,l) in enumerate(tiles):
        lab(d,i*240,y,'%d at 240. %s'%(t,l)); o.paste(fr(t).resize((240,135),Image.LANCZOS),(i*240,y+18))
    assert W*H<=1150000,(W,H)
    o.save('AV/sheet%s.png'%name,optimize=True); print(name,W,H,round(W*H/1e6,3))
def press(name,fault,measured):
    W=960
    hl,y0=head([('%s. THE WAY TO CONTINUE AND THE PRESS. %s'%(name,TR),WH),('WORST OPEN FAULT: '+fault,OR),(measured,WH)],W)
    way=[3102,3114,3126,3138,3150,3162,3174,3186]
    cut=(1570,945,1810,1075)
    ps=list(range(3190,3230,2))
    H=y0+2*(135+18)+5*(130+18)
    o=Image.new('RGB',(W,H),h.BG); d=ImageDraw.Draw(o); put(d,hl)
    y=y0
    for i,f in enumerate(way):
        x=(i%4)*240; yy=y+(i//4)*153
        lab(d,x,yy,'%d, whole, at 240'%f); o.paste(fr(f).resize((240,135),Image.LANCZOS),(x,yy+18))
    y+=306
    for i,f in enumerate(ps):
        x=(i%4)*240; yy=y+(i//4)*148
        lab(d,x,yy,'%d, a cut at 1,920%s'%(f,'  PRESS' if f==3204 else '  TURN' if f==3222 else '')); o.paste(hd(f).crop(cut),(x,yy+18))
    assert W*H<=1150000,(W,H)
    o.save('AV/sheet%s.png'%name,optimize=True); print(name,W,H,round(W*H/1e6,3))
if __name__=='__main__':
    whole('NV-1',2970,'THE VIEW AFTER THE SHREDDER, FIRST HOLD: the message, the tray and him, 1.4 times nearer than home.','he is small beside the tray and a third of the frame is bare paper to the east. Below the bar as a picture; it is nearer than home, where he was a speck.',[(2880,'from the tray'),(2892,'arrived'),(2898,'message on'),(2940,'he drags off')],'Not dimmed.')
    whole('NV-2',3066,'THE VIEW UNDER THE MESSAGE, SECOND HOLD: twice as near as home, as he goes up under it.','the hold is short, 0.85 second (3045 to 3096), before the lens goes home with his walk. The words are whole; he covers no letter.',[(3012,'he sets out'),(3024,'the lens nears'),(3036,'nearing'),(3048,'held')],'Not dimmed. Top edge 5 pixels clear of the line above.')
    press('NV-3','the button itself still answers with 2 pixels at 1,920 (the kit\'s travel of 6; not my file, asked of the lead). His hop shows only in his shadow, the view being straight down. He covers three letters of Continue while he stands on it.','STATED from the script: he sets out 3095 (was 3119), is on the button\'s middle from about 3190, hops 3191, lands 3204 as the button goes down; press 3204 and turn 3222 as before. No frame added, no line moved.')
