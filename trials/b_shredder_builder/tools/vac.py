from PIL import Image, ImageDraw, ImageFont
F=lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', s)
BG=(27,27,29); INK=(236,231,221); WARN=(255,170,90)
S='/home/user/workspace/wjae/out/work/seq/frame-%06d-preview-draft.png'
C='506b38e9'
def strip(out, frames, tw, th, cols, head):
    rows=(len(frames)+cols-1)//cols
    W=cols*tw; H=len(head)*20+8+rows*th
    o=Image.new('RGB',(W,H),BG); d=ImageDraw.Draw(o)
    for i,(t,c) in enumerate(head):
        assert d.textlength(t,font=F(12))<W-10, t
        d.text((6,i*20+4),t,font=F(12),fill=c)
    y0=len(head)*20+8
    for i,f in enumerate(frames):
        im=Image.open(S%f).convert('RGB').resize((tw,th),Image.LANCZOS)
        x=(i%cols)*tw; y=y0+(i//cols)*th
        o.paste(im,(x,y)); d.rectangle((x,y,x+30,y+12),fill=(0,0,0)); d.text((x+2,y),str(f),font=F(10),fill=(255,220,120))
    o.save(out,optimize=True); print(out,W,H,round(W*H/1e6,3),'MP')
base=[('WORST JOB APPLICATION EVER, film, step 3: the vacuum, about half as long (note 012 item 20) with TWO pushbacks (note 013 item 4). Film only; the live site fights as before.',INK),
 ('Join cb4be3a6, commit '+C+' (local, agent/c8s-shredder, no push). Draft tier, 960x540 frames.  LENGTH, from the port taking the arrow (4800) to the arrow in the cup:',INK),
 ('BEFORE 372 frames, 6.2 s (4800 to 5172).  NOW 174 frames, 2.9 s (4800 to 4974): 47 percent.  The fight alone: before 347 frames (5.78 s), now 156 frames (2.6 s).',INK),
 ('Beats: caught 4800, dragged to the rim by 4836 | PUSHBACK 1, 4836 to 4872 | slip 4872 to 4884 | PUSHBACK 2, longer and further, 4884 to 4932 | slip to 4944 | rim to 4956 | forced in, in the cup 4974.',INK)]
warn=[('WORST OPEN FAULT: the first pushback is short (36 frames, about a fifth of the picture\'s width) and starts 6 frames before the push in on the port has settled (4842). Second: no frame stands still',WARN),
 ('after 4974 (the streaks and the port run on to 5172, where the shells shut as today), so the frames to be cut at the join, 4975 to 5172, end on other streaks than they begin on.',WARN)]
strip('sheetV-1.png',list(range(4800,4888)),128,72,15,base+[('SHEET 1 of 3: EVERY FRAME, 4800 to 4887, at 128 px.',INK)]+warn)
strip('sheetV-2.png',list(range(4888,4975)),128,72,15,base+[('SHEET 2 of 3: EVERY FRAME, 4888 to 4974, at 128 px.',INK)]+warn)
h3=[('WORST JOB APPLICATION EVER, film, step 3: the vacuum, about half as long (note 012 item 20) with TWO pushbacks (note 013 item 4).',INK),
 ('Join cb4be3a6, commit '+C+' (local, agent/c8s-shredder, no push). Draft tier. Film only. SHEET 3 of 3: the beats, 16 frames at 320 px.',INK),
 ('LENGTH, port takes the arrow to arrow in the cup: BEFORE 372 frames, 6.2 s (4800 to 5172). NOW 174 frames, 2.9 s (4800 to 4974): 47 percent.',INK),
 ('Caught 4800 | dragged to 4836 | PUSHBACK 1 to 4872 | slip to 4884 | PUSHBACK 2 to 4932 | slip to 4944 | rim to 4956 | in the cup 4974.',INK),
 ('WORST OPEN FAULT: the first pushback is short (36 frames, about a fifth of the picture\'s width) and starts 6 frames before the view has settled (4842).',WARN),
 ('Second: no frame stands still after 4974; the streaks and the port run on to 5172, where the shells shut as today.',WARN)]
strip('sheetV-3.png',[4800,4818,4836,4848,4860,4872,4884,4896,4908,4920,4932,4944,4950,4956,4962,4974],320,180,4,h3)
