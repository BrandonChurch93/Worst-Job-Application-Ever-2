from PIL import Image, ImageDraw, ImageFont
F=lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', s)
BG=(27,27,29); INK=(236,231,221); WARN=(255,170,90)
def sheet(out, head, rows, gap=6, lab=20):
    W=max(sum(im.width for im,_ in r)+gap*(len(r)+1) for r in rows)
    H=len(head)*20+gap+sum(max(im.height for im,_ in r)+lab+gap for r in rows)
    o=Image.new('RGB',(W,H),BG); d=ImageDraw.Draw(o)
    for i,(t,c) in enumerate(head): d.text((6,i*20+4),t,font=F(12),fill=c)
    assert all(d.textlength(t,font=F(12))<W-10 for t,_ in head), [t for t,_ in head if d.textlength(t,font=F(12))>=W-10]
    y=len(head)*20+gap
    for r in rows:
        x=gap; h=max(im.height for im,_ in r)
        for im,l in r:
            o.paste(im,(x,y)); d.text((x+2,y+im.height+3),l,font=F(12),fill=INK); x+=im.width+gap
        y+=h+lab+gap
    o.save(out,optimize=True); print(out,W,H,round(W*H/1e6,3),'MP')
C='85dd63e2'
names={'a':'(a) NO WORD: ceramic cheeks, frosted cover, orange bar and button','b':'(b) THE WORD: as (a), the approved word SHREDDER small on the cover (Inter 600, 8 page px)','c':'(c) ORANGE: orange plastic cheeks, brushed aluminium cover, ceramic button'}
for k in 'abc':
    im=Image.open(f'look{k}-2560-hd.png').convert('RGB')
    head=[('WORST JOB APPLICATION EVER, film, step 1, STEP B sheet B2: the shredder as a still, one way a sheet.',INK),
     ('WAY '+names[k],INK),
     ('Join cb4be3a6, commit '+C+' (local, agent/c8s-shredder, no push). Film frame 2560, draft tier, drawn at 1920x1080. Film only.',INK),
     ('Today\'s timing: the scene is NOT settled (STEP C). North is up. The sheet rides the apron and bends over the north comb into the slot;',INK),
     ('12 strips, each one disc place wide, come out south under the cover into the glass tray. 16 disc places across the mouth, 8 discs a shaft.',INK),
     ('WORST OPEN FAULT: the teeth. Seen straight down a tooth is only a step in the bright line of a disc: the discs read round by their shade,',WARN),
     ('the hooks hardly at all. Second: today the arrow pulls the sheet askew, so it covers most of the north comb.',WARN)]
    sheet(f'sheetB2-{k}.png',head,[[(im.resize((960,540),Image.LANCZOS),'The whole frame at 960 wide (the preview size), the tug framing, frame 2560')],[(im.crop((620,345,1580,785)),'REAL SIZE cut, 1 px = 1 film px at 1920 wide: 960 x 440 from (620, 345), frame 2560')]])
