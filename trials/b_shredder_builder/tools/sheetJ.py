from PIL import Image, ImageDraw
import sheetH as S
F=S.F; BG=S.BG; INK=S.INK; WARN=S.WARN; CAP=S.CAP
K='/home/user/workspace/scratch/keep/%s/frame-%06d-hd-draft.png'
def sheet(out,cells,tw,th,cols,head,cl=1):
    W=cols*tw; hl=S.headlines(head,W,10); y0=len(hl)*13+8; ch=cl*12+4; nr=(len(cells)+cols-1)//cols; H=y0+nr*(th+ch)
    o=Image.new('RGB',(W,H),BG); d=ImageDraw.Draw(o)
    for i,(t,c) in enumerate(hl): d.text((6,i*13+4),t,font=F(10),fill=c)
    for i,(k,f,lab,cap) in enumerate(cells):
        im=Image.open(K%(k,f)).convert('RGB').resize((tw,th),Image.LANCZOS)
        x=(i%cols)*tw; y=y0+(i//cols)*(th+ch); o.paste(im,(x,y)); S.tag(d,x,y,lab)
        ls=S.wrap(cap,tw,9); assert len(ls)<=cl,(f,len(ls))
        for j,l in enumerate(ls): d.text((x+4,y+th+2+j*12),l,font=F(9),fill=CAP)
    assert W*H<=1150000,(W,H,W*H)
    o.save('/home/user/workspace/scratch/J/'+out,optimize=True); print(out,W,H,round(W*H/1e6,3),'MP')
JOIN='Join cb4be3a6 (the chain lies on the wiring draft 7b4c3150). DRAFT tier, 1920 by 1080 shown small. The committed lens, straight down; no trial in these.'
sheet('sheetJ-1.png',[
 ('w676',2700,'2700, frame 676 wide (commit 81c19af0)','MEASURED: he is 0.184 of the frame high; the plate about 20 page px clear of the bottom edge.'),
 ('w676',2880,'2880, frame 676 wide (commit 81c19af0)','The tray whole inside, the strips gathering.'),
 ('w620',2700,'2700, frame 620 wide (NOT committed)','MEASURED: he is 0.201 of the frame high; the plate ends on the bottom edge.'),
 ('w620',2880,'2880, frame 620 wide (NOT committed)','The plate butts on the frame: no room round the machine below.'),
],640,360,2,[
 ('SHEET J-1, SHREDDER, the width of the tug frame. '+JOIN,INK),
 ('WORST OPEN FAULT: the kept test of the tug frame (tests/step1-script.test.ts, "moves straight in to one frame ...") holds two figures and the machine of look B cannot meet both with room round it. Under 680 px of page wide: MET at 676 (top row). He at least 0.2 of the frame high (so under 622 px wide): NOT MET at 676, and at 620 (bottom row) the plate stands on the bottom edge. BELOW THE BAR as a framing either way: he is small beside the machine. Asked of the Builder: which holds.',WARN),
 ('MEASURED on the chain with the beat borders on: at 676 that test passes every line but the one of his height (0.184 against more than 0.2). The least margin of the arrow to the frame in the tug 108 px at 1920 (rule: more than 70).',CAP)])
sheet('sheetJ-2.png',[('w676',f,str(f),'') for f in range(2886,2909)],240,135,5,[
 ('SHEET J-2, SHREDDER, the lens home before the message (commit b235b229). '+JOIN+' Every frame 2886 to 2908.',INK),
 ('WORST OPEN FAULT: the way home is twice as fast as it was (18 frames where it took 36), so the page words pass the frame edge fast and the draft tier doubles them (2 samples a frame); not seen at a higher tier (UNKNOWN). The other way, starting 18 frames sooner and keeping 36, was not taken: the strips would gather (2867 to 2887) while the lens is already leaving.',WARN),
 ('MEASURED: he is whole on the page from 2888; the lens leaves at 2888 and is home on 2906; the message shows on 2906 (step 29.4375 s). The kept rule, tests/step1.test.ts "lands the reset ... seen front-on from home all the while": passes.',CAP)])
