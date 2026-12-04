import sys
sys.path.insert(0,'/home/user/workspace/scratch')
import sheetH as h
from PIL import Image, ImageDraw
WH=(236,231,221); OR=(255,170,60); FS=16; LH=19; LB=21
C=sys.argv[1]; T=sys.argv[2]
def fr(f):
    for D in ('n11m','n11'):
        try: return Image.open('AV/%s/frame-%06d-preview-draft.png'%(D,f)).convert('RGB')
        except FileNotFoundError: pass
    raise SystemExit('no picture %d'%f)
def hd(f,D='n11hd'): return Image.open('AV/%s/frame-%06d-hd-draft.png'%(D,f)).convert('RGB')
def head(lines,W):
    hl=h.headlines(lines,W,FS); return hl,len(hl)*LH+6
def put(d,hl):
    for i,(t,c) in enumerate(hl): d.text((6,i*LH+2),t,font=h.F(FS),fill=c)
def lab(d,x,y,t,w):
    assert d.textlength(t,font=h.F(16))<=w-6,(t,d.textlength(t,font=h.F(16)),w)
    d.text((x+3,y+1),t,font=h.F(16),fill=h.TAG)
TR='A TRIAL, film only, in no film, behind its own switch. Draft tier, %s MT, Dec 4, 2026. Join 940b6514, patch commit %s.'%(T,C)
def save(o,name):
    W,H=o.size; assert W*H<=1150000,(W,H); o.save('AV/sheet%s.png'%name,optimize=True); print(name,W,H,round(W*H/1e6,3))
def tiles(name,title,fault,extra,cells,tw,th,cols,get):
    W=cols*tw; hl,y0=head([('%s. %s %s'%(name,title,TR),WH),('WORST OPEN FAULT: '+fault,OR)]+[(e,WH) for e in extra],W)
    rows=(len(cells)+cols-1)//cols; H=y0+rows*(th+LB)
    o=Image.new('RGB',(W,H),h.BG); d=ImageDraw.Draw(o); put(d,hl)
    for i,(f,l) in enumerate(cells):
        x=(i%cols)*tw; y=y0+(i//cols)*(th+LB)
        lab(d,x,y,'%d %s'%(f,l),tw); o.paste(get(f),(x,y+LB))
    save(o,name)
if __name__=='__main__':
    tiles('NR-1','NEAR: THE LENS GOES WITH HIM TO CONTINUE AND STANDS NEAR FOR THE PRESS. Whole frames at a third (320 of 960).',
      'the nearer view takes the message out of the picture. MEASURED on the pictures at 960, every frame drawn at the borders: the message stands on the page 2894 to 3221 (328 frames, 5.467 s); it is whole inside the picture 2894 to 3113 (220 frames, 3.667 s), cut by the left and top edge 3114 to 3127, out of the picture 3128 to 3209 (82 frames, 1.367 s), cut again 3210 to 3213, whole again 3214 to 3221 (8 frames) but doubled by the lens going home until 3220. With NEAR off it is in the picture all 328 frames.',
      ['Second fault: the lens goes home in 19 frames (3203 to 3222) so that the page turn is seen as approved; at this tier the words and the heading are doubled on 3210 to 3220. Third: between the words leaving (3128) and Continue coming in at the right edge (3140, whole in the picture from 3154) the picture holds little but him and paper. MEASURED on the pictures.'],
      [(3034,'the lens stands under the words'),(3082,'he sets out, the lens leaves'),(3100,'east and south with him'),(3113,'last frame the words are whole'),(3120,'the words cut'),(3128,'the words gone'),(3156,'Continue whole in the picture'),(3180,'the lens stands at Continue'),(3204,'he comes down, the press'),(3212,'the lens goes home'),(3218,'whole, doubled'),(3221,'last frame before the turn')],
      320,180,4,lambda f: fr(f).resize((320,180),Image.LANCZOS))
    def pair(f):
        return fr(f).crop((560,350,880,530))
    W=1280
    hl,y0=head([('NR-2. NEAR: THE PRESS ON CONTINUE IN THE NEARER VIEW. Top: cuts at 960, one to one. Bottom: cuts at 1,920, one to one. Wind-up switch on. '+TR,WH),('WORST OPEN FAULT: he covers the letters t, i, n of Continue from 3186 to the turn (he lands on the middle of the button, as ordered). The button itself still answers with about 2 pixels of travel (the kit travel; no mark at the rim, by the lead\'s NO). He is in front of the button on every frame drawn (3186 to 3214, every 2nd), by eye.',OR),('The frames of the hop (cued 3191) and of the landing (3204) are read from the script, not measured.',WH)],W)
    top=[(3186,'he is on the button'),(3192,'the hop is cued (3191)'),(3200,'in the air'),(3204,'he comes down, the press')]
    bot=[(3202,'before'),(3204,'he comes down: the button is pressed')]
    H=y0+(180+LB)+(300+LB)
    o=Image.new('RGB',(W,H),h.BG); d=ImageDraw.Draw(o); put(d,hl)
    for i,(f,l) in enumerate(top):
        lab(d,i*320,y0,'%d %s'%(f,l),320); o.paste(pair(f),(i*320,y0+LB))
    y=y0+180+LB
    for i,(f,l) in enumerate(bot):
        lab(d,i*640,y,'%d at 1,920. %s'%(f,l),640); o.paste(hd(f).crop((1150,770,1790,1070)),(i*640,y+LB))
    save(o,'NR-2')
    fs=[3198,3200,3202,3204,3206]
    hl,y0=head([('WU-1. WIND-UP: THE TAP OF THE PRESS CUED 4 FRAMES SOONER (an existing acting move, no new look). Cuts at 1,920, one to one, the lens near. Top row the switch on, bottom row the switch off. '+TR,WH),('WORST OPEN FAULT: it does not do what it was asked for. With the cue 4 frames sooner the drawing back of the tap falls on 3200 to 3204 and its strike after he has come down (about 3206 to 3210; computed from the move\'s own times, not measured), so the press still reads as a lean, not as a wind-up and a strike on 3204. For the strike to fall on 3204 the cue would have to come about 8 frames sooner, more than the 2 to 4 allowed: a question, not built.',OR),('MEASURED: the two rows are equal by pixel to 3196 and differ from 3198 (changed pixels at 1,920: 1,537 on 3198, 10,642 on 3200, 11,707 on 3202, 11,651 on 3204, 8,497 on 3206). No beat border, narrator line or caption moves (the cue is his own, inside the beat).',WH)],W)
    H=y0+2*(214+LB)
    o=Image.new('RGB',(W,H),h.BG); d=ImageDraw.Draw(o); put(d,hl)
    for r,(D,w) in enumerate((('n11hd','ON'),('n11w0hd','OFF'))):
        for i,f in enumerate(fs):
            x=i*256; y=y0+r*(214+LB)
            lab(d,x,y,'%d %s%s'%(f,w,' he comes down' if f==3204 else ''),256); o.paste(hd(f,D).crop((1436,866,1692,1080)),(x,y+LB))
    save(o,'WU-1')
