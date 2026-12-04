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
C='9a7c2b4f'
im=Image.open('b3e-2560-hd.png').convert('RGB')
head=[('WORST JOB APPLICATION EVER, film, step 1, STEP B sheet B3: the shredder as a still, WAY (b), the approved word SHREDDER small on the cover.',INK),
 ('Join cb4be3a6, commit '+C+' (local, agent/c8s-shredder, no push). Film frame 2560, draft tier, drawn at 1920x1080. Film only. North is up.',INK),
 ('Today\'s timing: the scene is NOT settled (STEP C). MEASURED on this frame: the word\'s base line 6.8 degrees askew; the sheet\'s median (233, 231, 226);',INK),
 ('the part bent down into the slot about 65 levels darker over 40 px; 16 disc places, 6 teeth a disc, each tooth\'s gullet painted dark; 12 strips.',INK),
 ('Strips: two with the end rolled up, two that cross a neighbour, two folded into a small heap; each carries the sheet\'s grey rules where they cross it.',INK),
 ('WORST OPEN FAULT: the strips\' shadows on the tray are weak: the floor is clear glass on brushed aluminium, which takes little shade.',WARN),
 ('Second: the heap is a small knot of two strips, not a pile. Third: the part of the sheet bent into the slot is grey (about 160), not white.',WARN)]
sheet('sheetB3.png',head,[[(im.resize((960,540),Image.LANCZOS),'The whole frame at 960 wide (the preview size), the tug framing, frame 2560')],[(im.crop((620,365,1580,805)),'REAL SIZE cut, 1 px = 1 film px at 1920 wide: 960 x 440 from (620, 365), frame 2560')]])
