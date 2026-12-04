from PIL import Image, ImageDraw, ImageFont
F=lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', s)
BG=(27,27,29); INK=(236,231,221); WARN=(255,170,90)
A='/home/user/workspace/wjae/out/work/seq/frame-%06d-preview-draft.png'
J='/home/user/workspace/scratch/j1/frame-%06d-preview-draft.png'
C='d6d34ed2'
def sheet(out, rows, tw, th, cols, head, fs=12, lh=20, extra=None):
    n=len(rows); nr=(n+cols-1)//cols
    W=cols*tw
    m=ImageDraw.Draw(Image.new('RGB',(8,8)))
    lines=[]
    for t,c in head:
        cur=''
        for w in t.split(' '):
            if cur and m.textlength(cur+' '+w,font=F(fs))>W-14: lines.append((cur,c)); cur=w
            else: cur=(cur+' '+w) if cur else w
        lines.append((cur,c))
    head=lines
    y0=len(head)*lh+8; H=y0+nr*th+(extra[1] if extra else 0)
    o=Image.new('RGB',(W,H),BG); d=ImageDraw.Draw(o)
    for i,(t,c) in enumerate(head):
        d.text((6,i*lh+4),t,font=F(fs),fill=c)
    for i,(src,f,lab) in enumerate(rows):
        im=Image.open(src%f).convert('RGB').resize((tw,th),Image.LANCZOS)
        x=(i%cols)*tw; y=y0+(i//cols)*th
        o.paste(im,(x,y)); t=lab or str(f); w=int(d.textlength(t,font=F(10)))+5
        d.rectangle((x,y,x+w,y+12),fill=(0,0,0)); d.text((x+2,y),t,font=F(10),fill=(255,220,120))
    if extra: extra[0](o,d,y0+nr*th)
    assert W*H<=1150000,(out,W,H,len(head))
    o.save(out,optimize=True); print(out,W,H,round(W*H/1e6,3),'MP')
T='tests/b-video.test.ts fails on the clean join too ("expected 18400f8e to be 2acd56e0"); not mine to mend.'
base=[('WORST JOB APPLICATION EVER, film, step 3: the vacuum V2. About half as long (note 012 item 20), TWO pushbacks told apart (note 013 item 4; the critic\'s five points). Film only; the live site fights as before.',INK),
 ('Join cb4be3a6, commit '+C+' (local, agent/c8s-shredder, no push). Draft tier, 960x540 frames.  LENGTH, port takes the arrow (4800) to the arrow in the cup: BEFORE 372 frames, 6.2 s (to 5172). NOW 174 frames, 2.9 s (to 4974): 47 percent.',INK),
 ('BEATS: caught 4800 | dragged, lens settled by 4836 | PUSHBACK 1, low and straight, 4842 to 4872: burst, stall 4853 to 4864, burst | slip | PUSHBACK 2, climbing, tip turned into the pull, 4890 to 4932: burst, JERK BACK 4900 to 4903, stall to 4916, burst | slip | rim to 4956 | cup 4974.',INK),
 ('MEASURED on these frames, in px at 1920 (centre of the arrow): pushback 1 wins 327 px, 19 px a frame, stall 3, then 17; height steady. Pushback 2 wins 592 px: 33 to 54 a frame, jerk back 83 px in 3 frames (rests at 69), stall 0 to 9, then 20; climbs 213 px; left edge 184 px inside at 4932.',INK)]
warn=[('WORST OPEN FAULT: condition 1 of the Builder is OPEN: the offset of the streaks (198 frames) is read from the two seconds of the seal in the code, not yet from the film\'s cut list; the wiring helper has not entered the cut (the key will be vacuumCut in src/film-order.json; my test is ready for it).',WARN),
 ('Second: the jerk back peaks at 83 px by the box\'s centre, 3 px over the 80 asked (78 by the left edge), and it takes three frames, not two. Third: the arrow has no hands or sweat here, so both pushbacks are still one stiff arrow moved about. '+T,WARN)]
for t,c in base+warn: pass
sheet('sheetV2-1.png',[(A,f,None) for f in range(4800,4888)],128,72,15,base+[('SHEET 1 of 5: EVERY FRAME, 4800 to 4887, at 128 px.',INK)]+warn,fs=10,lh=14)
sheet('sheetV2-2.png',[(A,f,None) for f in range(4888,4975)],128,72,15,base+[('SHEET 2 of 5: EVERY FRAME, 4888 to 4974, at 128 px.',INK)]+warn,fs=10,lh=14)
h3=[('WORST JOB APPLICATION EVER, film, step 3: the vacuum V2, two pushbacks told apart. Join cb4be3a6, commit '+C+' (local, no push). Draft tier. Film only.',INK),
 ('SHEET 3 of 5: THE BEATS, 16 frames at 320 px. Top row: caught, dragged, lens settled, PUSHBACK 1 first burst. Row 2: its stall, second burst, its end, the slip.',INK),
 ('Row 3: PUSHBACK 2 first burst, before the jerk (4900), after the jerk (4903: 83 px nearer the port), the stall. Row 4: the last burst, its end (4932), the rim, in the cup (4974).',INK),
 ('LENGTH: BEFORE 372 frames, 6.2 s (4800 to 5172). NOW 174 frames, 2.9 s (4800 to 4974): 47 percent. Pushback 1 wins 327 px at 1920, pushback 2 wins 592 px and climbs 213 px (MEASURED).',INK),
 ('WORST OPEN FAULT: condition 1 OPEN (the streaks\' offset is not yet read from the cut list; no cut entered yet). In the picture: one stiff arrow, no hands or sweat; the jerk takes 3 frames.',WARN),
 (T,WARN)]
sheet('sheetV2-3.png',[(A,f,None) for f in [4800,4824,4837,4845,4856,4868,4872,4883,4893,4900,4903,4912,4924,4932,4950,4974]],320,180,4,h3)
h4=[('VACUUM V2, SHEET 4 of 5: THE JOIN after 4974, the straight cut both ways, whole frames at 320. Join cb4be3a6, commit '+C+' (local, no push). Draft. Top row: WAY 1, the last six frames with the streaks on the scene\'s own clock (offset 0). Middle row: WAY 2 (in the commit), the same six frames with the streaks, rings and shiver',INK),
 ('198 frames ahead, so 4974 carries what 5172 carried. Bottom row: the six frames that follow in the film as cut, 5173 to 5178, the same in both ways and unchanged (mine against the join\'s 5173: 0.07 percent of px differ by over 24 levels). No spare frame is used: the streaks are alive at 5173 in the standing film, so they cannot die before it.',INK),
 ('MEASURED, mean grey difference of whole frames: way 1 4974 to 5173: 11.88; way 2: 11.55; the standing film\'s own 5171 to 5173: 11.82; my 4973 against the join\'s 5171: 1.15 (same streaks). WORST FAULT: by number way 1 is hardly worse; way 2 is sure only if the cut is exactly 4975 to 5172. Condition 1 OPEN (see sheet 1). '+T[:40]+'.',WARN)]
rows=[(J,f,'way 1  %d'%f) for f in range(4969,4975)]+[(A,f,'way 2  %d'%f) for f in range(4969,4975)]+[(A,f,'both  %d'%f) for f in range(5173,5179)]
sheet('sheetV2-4.png',rows,320,180,6,h4,fs=10,lh=16)
def extra(o,d,y):
    a=Image.open('/home/user/workspace/wjae/out/work/seq/frame-005174-hd-draft.png').convert('RGB').crop((1197,376,1557,616))
    b=Image.open('/home/user/workspace/wjae-slice/out/work/seq/frame-005174-hd-draft.png').convert('RGB').crop((1197,376,1557,616))
    o.paste(a,(40,y+22)); o.paste(b,(440,y+22))
    d.text((40,y+4),'5174, MINE ('+C+'), real size, 360x240 of the 1920 frame',font=F(11),fill=INK)
    d.text((440,y+4),'5174, THE JOIN cb4be3a6, the same cut',font=F(11),fill=INK)
    lines=['MEASURED on the two 1920 frames of 5174:','2,841 px differ by more than 8 levels,','all inside x 1292 to 1462, y 442 to 550','(the arrow in the cup). Outside it: none.','STATED: in my film the arrow has lain in','the cup since 4974; in the join it arrived','at 5172, so its springs stand a hair apart.','','PAGE TURN (top rows): mean grey difference','frame to frame: 4778 to 4782: 6.33, 4.78,','2.78, 1.21 (the turn eases out); 4785 to','4790: 1.08, 1.21, 1.15, 1.01, 1.03. No step.']
    for i,t in enumerate(lines): d.text((840,y+22+i*18),t,font=F(12),fill=INK)
h5=[('VACUUM V2, SHEET 5 of 5. Join cb4be3a6, commit '+C+' (local, no push). Draft tier. THE OTHER END of the one clock, whole frames at 320. Top row: the page comes to rest in the picture (4778 to 4781). Second row: the end of the turn by the code, half a second into the unit: its last two frames (4786, 4787) and the first two after (4788, 4789).',INK),
 ('The waiting port\'s dust runs 198 frames ahead from the first frame the page is seen (4758), film only, on one clock to 4974, so there is no jump at the turn or at 4800.',INK),
 ('Below: frame 5174 at real size, mine beside the join\'s (the critic\'s ask). WORST FAULT: the arrow in the cup differs by a hair from the join\'s; the dust on 4758 to 4799 is in another phase than in the standing film (same look).',WARN),
 (T,WARN)]
sheet('sheetV2-5.png',[(A,f,None) for f in (4778,4779,4780,4781,4786,4787,4788,4789)],320,180,4,h5,extra=(extra,270))
