from PIL import Image, ImageDraw, ImageFont
F=lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', s)
BG=(27,27,29); INK=(236,231,221); WARN=(255,170,90)
def sheet(out, head, rows, gap=6, lab=20):
    # rows: list of lists of (image,label)
    W=max(sum(im.width for im,_ in r)+gap*(len(r)+1) for r in rows)
    H=len(head)*22+gap+sum(max(im.height for im,_ in r)+lab+gap for r in rows)
    o=Image.new('RGB',(W,H),BG); d=ImageDraw.Draw(o)
    for i,(t,c) in enumerate(head): d.text((6,i*22+4),t,font=F(13),fill=c)
    y=len(head)*22+gap
    for r in rows:
        x=gap; h=max(im.height for im,_ in r)
        for im,l in r:
            o.paste(im,(x,y)); d.text((x+2,y+im.height+3),l,font=F(12),fill=INK); x+=im.width+gap
        y+=h+lab+gap
    o.save(out,optimize=True); print(out,W,H,round(W*H/1e6,3),'MP')
L={k:Image.open(f'look-{k}-2640.png').convert('RGB') for k in 'abc'}
O={k:Image.open(f'open-{k}-2424.png').convert('RGB') for k in 'abc'}
wide=Image.open('wide-a-2364.png').convert('RGB')
sc=lambda im,w: im.resize((w,round(im.height*w/im.width)),Image.LANCZOS)
C='1f4cb789'
head=[('WORST JOB APPLICATION EVER, film, step 1, STEP B: the shredder as a still, three ways.  Join cb4be3a6, commit '+C+' (local, agent/c8s-shredder, no push).  hd 1920x1080, draft tier.  Film only.',INK),
 ('Top row, in place: frame 2364 the whole page, frame 2640 the film framing of the tug of war (both at 0.16). Bottom row: REAL SIZE cuts (1 px = 1 film px), 520 x 400 from (868, 392), frame 2424.',INK),
 ('North is up: the sheet rides the aluminium apron, goes over the north roller and down between the two; the strips come out on the south at once. The scene is NOT settled: today\'s timing; rise, real time shredding, sweat, wind are STEP C.',INK),
 ('WORST OPEN FAULT: the strips overrun the base plate onto the page in (a) and (b) (top row). Second: in the tug the sheet and the hands hide most of the north roller. Third: the nip shows as a ragged black line.',WARN)]
w=300
box=(868,392,1388,792)
sheet('sheetB.png',head,[[ (sc(wide,w),'(a) whole page, frame 2364'),(sc(L['a'],w),'(a) no word. Frame 2640'),(sc(L['b'],w),'(b) the word on the cover. Frame 2640'),(sc(L['c'],w),'(c) orange body, glass tray. Frame 2640')],
 [(O['a'].crop(box),'(a) no word: ceramic cheeks, glass cover, orange bar, button and chute'),(O['b'].crop(box),'(b) as (a), the approved word SHREDDER small on the cover (Inter 600, 8 page px)'),(O['c'].crop(box),'(c) orange cheeks, brushed cover, ceramic button, glass tray to the south')]])
