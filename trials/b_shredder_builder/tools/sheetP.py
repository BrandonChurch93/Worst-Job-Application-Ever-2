from PIL import Image, ImageDraw, ImageFont
F=lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', s)
BG=(27,27,29); INK=(236,231,221); WARN=(255,170,90); CAP=(205,200,190)
S='/home/user/workspace/wjae/out/work/seq/frame-%06d-hd-draft.png'
def wrap(t,W,fs):
    m=ImageDraw.Draw(Image.new('RGB',(8,8))); lines=[]; cur=''
    for w in t.split(' '):
        if cur and m.textlength(cur+' '+w,font=F(fs))>W-10: lines.append(cur); cur=w
        else: cur=(cur+' '+w) if cur else w
    lines.append(cur); return lines
def sheet(out,cells,tw,th,cols,head,fs=10,lh=13,cl=4):
    W=cols*tw; hl=[]
    for t,c in head: hl+=[(l,c) for l in wrap(t,W,fs)]
    y0=len(hl)*lh+8; ch=cl*12+4; nr=(len(cells)+cols-1)//cols; H=y0+nr*(th+ch)
    o=Image.new('RGB',(W,H),BG); d=ImageDraw.Draw(o)
    for i,(t,c) in enumerate(hl): d.text((6,i*lh+4),t,font=F(fs),fill=c)
    for i,(f,lab,cap) in enumerate(cells):
        im=Image.open(S%f).convert('RGB').resize((tw,th),Image.LANCZOS)
        x=(i%cols)*tw; y=y0+(i//cols)*(th+ch); o.paste(im,(x,y))
        t=lab; w=int(d.textlength(t,font=F(10)))+5
        d.rectangle((x,y,x+w,y+12),fill=(0,0,0)); d.text((x+2,y),t,font=F(10),fill=(255,220,120))
        ls=wrap(cap,tw,9); assert len(ls)<=cl,(f,len(ls))
        for j,l in enumerate(ls): d.text((x+4,y+th+2+j*12),l,font=F(9),fill=CAP)
    assert W*H<=1150000,(W,H,W*H)
    o.save('/home/user/workspace/scratch/P/'+out,optimize=True); print(out,W,H,round(W*H/1e6,3),'MP')
cells=[
 (2440,'1  2440','The machine stands up out of the page and the lens comes down to it from the form: low and near, looking up the page. No cut; one move of 55 frames from the wind.'),
 (2478,'2  2478','The sheet comes down on the mouth. The page is dark round the machine, a warm light burns in the slot, the cutters turn.'),
 (2493,'3  2493','THE BITE (2491). The cutters take the sheet and it snaps taut; his arms come out in the next frames. The motor surges: the light flares, the housing shakes.'),
 (2530,'4  2530','He is dragged: the first haul of the machine (2525). Strips come out below in the same frames (item 16).'),
 (2629,'5  2629','He digs in and gains: the sheet comes back out a little. The lens pushes in slowly through the whole fight (640 to 470 px away).'),
 (2700,'6  2700','He loses ground. Scraps of paper are thrown up at each haul. Sweat at the size of his approved Nervous figure (the acting helper\'s; not in this rough).'),
 (2750,'7  2750','The big bite (2742): the last of the sheet, he is pulled thin over the mouth.'),
 (2766,'8  2766','THE LOSS AS A BLOW (2762). The sheet goes in one pull, a burst of strips is thrown up at the lens, the lens is knocked back and rings.'),
 (2782,'9  2782','He is thrown back from the mouth; the strips rain down into the tray. None is left on the page.'),
 (2806,'10  2806','The pull has him: he claws at the page and is dragged in two jerks (item 17). The lens is lowest and nearest here.'),
 (2826,'11  2826','His tail is at the cutters: the last hold before he goes in.'),
 (2842,'12  2842','He goes through the cutters in real time and comes out below as strips, toward the lens (item 16). Then the lens rises over the tray for the zip.'),
]
ID='Join cb4be3a6, commit c73385a2 plus an UNCOMMITTED trial behind one switch (CINE in the film path of the resume page; the arms trial is on too). Draft tier, drawn at 1920, shown at 320 x 180. Film only. No push. No beat is longer or shorter: every frame number is the film\'s own.'
head=[
 ('WORST JOB APPLICATION EVER, film, step 1, the shredder scene. PLAN SHEET (a plan, nothing ruled) for Brandon\'s word of 12:17 AM MT December 2: "very underwhelming. should be much more cinematic." Twelve ROUGH frames, each a real draw of the scene with a trial lens, light and burst; nothing here is finished. '+ID,INK),
 ('WHAT I TAKE, all five: (3) THE LENS carries the most: low and near the mouth instead of straight down from far, a slow push through the fight, a knock at the loss. (4) LIGHT: the page dark round the machine, a warm light in the slot. (1) THE MACHINE AS A DANGER: cutters turning, a surge at each haul (light flares, housing shakes). (5) THE LOSS AS A BLOW: a burst of strips at the lens, he is thrown back. (2) THE FIGHT IN BEATS is in the tug already (bite, dragged, digs in, gains, loses, the big bite); the lens and the surges now mark each beat.',INK),
 ('WORST OPEN FAULT: he is small and lies flat on the page, so from a low lens he reads less than the machine does; the fight needs him larger in the picture or raised on his arms (the acting helper\'s figure). Next: the warm light turns him tan in 7 and 8, which breaks the rule that he keeps his white face; the light must not colour him. The machine\'s ceramic reads grey from the side. The arms in 8 to 11 are the trial the critic did NOT take (thin wires; to be drawn again to his six points). The dark is a shade on the page only: the drop zone stays bright; a true dimming of the room needs the page\'s light lever, which is not my file. The burst strips are plain boxes. The lens is a rough of mine; the camera helper has not seen it. Sweat (item 17) is still the acting helper\'s. tests/b-video.test.ts fails on the clean join too; not mine to mend.',WARN),
]
sheet('sheetP-1.png',cells,320,180,4,head,cl=3)
