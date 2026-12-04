import sys
sys.path.insert(0,'/home/user/workspace/scratch')
import sheetH as h
from PIL import Image, ImageDraw
WH=(236,231,221); OR=(255,170,60); FS=11; LH=14
C='2b02f1b0'
def fr(f): return Image.open('AV/c7/frame-%06d-preview-draft.png'%f).convert('RGB')
def head(o,d,lines,W):
    hl=h.headlines(lines,W,FS)
    for i,(t,c) in enumerate(hl): d.text((6,i*LH+3),t,font=h.F(FS),fill=c)
    return len(hl)*LH+8
def sw4():
    W=1140
    lines=[('SW-4. THE SWEAT DROPS WITH A WHITE POINT (asked a) AND THE FRAMES OF THE THREE BLOWS (asked b). A trial, film only, in no film. Draft tier, drawn 2:06 to 2:08 AM MT, December 4, 2026. Join 940b6514, patch commit %s. Every picture is a cut of the whole frame at 960.'%C,WH),
     ('WORST OPEN FAULT: he himself does not sweat and his body shows no strain (the acting helper\'s file, not built), so the tug stays BELOW THE BAR. On this sheet: no drop is seen on the frame a blow lands; the first shows one or two frames after it, and blow 1 lands in a change of view. A drop crosses his dark rim as it leaves him (2716, 2717, 2749, 2750, 2785).',OR),
     ('MEASURED at 960, with against without: 2754 seven marks of 8 pixels or more (56, 52, 49, 31, 25, 21, 12), 2788 eight (70, 62, 60, 25, 23, 12, 10, 8), by 30 levels of brightness. The brightest pixel inside each of the three largest drops of 2754 is 252, 252, 250 of 255: white. Changed since SW-2: a white point, a lighter top, a wider dark edge; a blow throws its drops within 4 frames in place of 5; a drop starts 5 to 14 pixels out from his head in place of 2 to 13.',WH)]
    tmp=Image.new('RGB',(W,200)); y0=head(tmp,ImageDraw.Draw(tmp),lines,W)
    H=y0+14+270+6+3*(150+14)+4
    o=Image.new('RGB',(W,H),h.BG); d=ImageDraw.Draw(o); head(o,d,lines,W)
    y=y0
    x=0
    for f,b in ((2754,(452,43,592,133)),(2788,(324,67,464,157))):
        im=fr(f).crop(b)
        d.text((x+4,y),'(a) %d, one to one'%f,font=h.F(10),fill=h.TAG); o.paste(im,(x,y+14))
        d.text((x+150+4,y),'(a) %d, the same cut 3 times as large'%f,font=h.F(10),fill=h.TAG); o.paste(im.resize((420,270),Image.NEAREST),(x+150,y+14))
        x+=570
    y+=14+270+6
    rows=((2714,(260,0,500,150),'blow 1'),(2747,(280,10,520,160),'blow 2, east'),(2783,(360,10,600,160),'blow 3, west'))
    x0=(W-960)//2
    for r,(f0,b,name) in enumerate(rows):
        for k in range(4):
            f=f0+k
            d.text((x0+k*240+4,y),'(b) %d  %s%s'%(f,name,'' if k==0 else ', %d after'%k),font=h.F(10),fill=h.TAG)
            o.paste(fr(f).crop(b),(x0+k*240,y+14))
        y+=164
    assert W*H<=1150000,(W,H,W*H)
    o.save('AV/sheetSW-4.png',optimize=True); print('SW-4',W,H,round(W*H/1e6,3))
def sw5():
    W=1200
    lines=[('SW-5. THE FLIGHT OF THE DROPS OF BLOW 3 (asked c): every second frame 2783 to 2799 and 2800, round his head, each a cut of the whole frame at 960, one to one. A trial, film only, in no film. Draft tier, drawn 2:07 AM MT, December 4, 2026. Join 940b6514, patch commit %s.'%C,WH),
     ('WORST OPEN FAULT: he himself does not sweat and his body shows no strain (the acting helper\'s file, not built), so the tug stays BELOW THE BAR. On this sheet: from 2793 the drops fall across his black arm and the dark of the slot, where they read less than on the pale deck; none rests on him or on his white face.',OR),
     ('The cut moves west with him: 2783 and 2785 show 340 to 580 across, the others 250 to 490.',WH)]
    tmp=Image.new('RGB',(W,200)); y0=head(tmp,ImageDraw.Draw(tmp),lines,W)
    H=y0+2*164+4
    o=Image.new('RGB',(W,H),h.BG); d=ImageDraw.Draw(o); head(o,d,lines,W)
    fs=[2783,2785,2787,2789,2791,2793,2795,2797,2799,2800]
    for i,f in enumerate(fs):
        b=(340,10,580,160) if f<2787 else (250,10,490,160)
        x=(i%5)*240; y=y0+(i//5)*164
        d.text((x+4,y),'(c) %d'%f,font=h.F(10),fill=h.TAG); o.paste(fr(f).crop(b),(x,y+14))
    assert W*H<=1150000,(W,H,W*H)
    o.save('AV/sheetSW-5.png',optimize=True); print('SW-5',W,H,round(W*H/1e6,3))
sw4(); sw5()
