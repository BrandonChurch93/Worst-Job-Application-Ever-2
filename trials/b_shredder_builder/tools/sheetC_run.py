exec(open('/home/user/workspace/scratch/sheetC.py').read())
HEAD='WORST JOB APPLICATION EVER, film, step 1: the resume and the shredder, STEP C (change note 012 items 14 to 17). '
W1=('WORST OPEN FAULT of STEP C: the sweat is small. At real size it reads as drops on the body (sheet 2), at film speed it may read as specks, and few beads stand beside him; it is the arrow\'s own nervous look at full, asked through a patch for src/cursor/body.ts that is NOT in my commit (the acting helper\'s file). Second: in the drag he has no arms (arms only in the tug, as today), so the struggle is flight, hold, slip, claw and streaks. Below the bar: no; at the floor, 7, by my eye.',WARN)
TT=(T+' The full run of my tree: 39 tests fail in 11 files; see my mail for which of them fail on the clean join too.',WARN)
# 1 the pull
sheet('sheetC-1.png',[(f,None,None) for f in range(2580,2601,4)],480,270,3,[
 (HEAD+ID,INK),
 ('SHEET 1 of 7: ONE PULL OF THE MACHINE (pull 3), every fourth frame, whole, at 480. The cutters take the sheet from 2583 to 2598; before it the arrow has won a little back.',INK),
 ('MEASURED on these 1920 frames, 2580 to 2600: the word Resume travels 34.3 px toward the cutters (centre of its ink); the strips grow 36 px (seven of the eight read cleanly: 35 or 36). 4.7 percent apart, inside the tenth asked. In the arrow\'s win before (2568 to 2584) the word goes back 3.7 px and the strips go back in 5 px.',INK),
 ('THE CUTTERS, STATED from the code: one steady speed through the tug, 4 radians a second = 3.8 degrees a frame, 15 degrees per four frames; six teeth, 60 degrees apart, so no step here can read as standing or running back. Top of the north cutter moves south, top of the south cutter north (into the nip). They never reverse; when he wins the sheet slips back through turning cutters.',INK),
 ('MEND 3 (the bent part), MEASURED on 2600, clean columns x 1004 and 1176: level white 224 to 234 down to about y 504, then ONE fall to the cover at y 547: 217 and 210 at 524, 207 at 532, 189 and 191 at 538, 132 and 139 at 546. About 42 px long; nothing under 189 before the last 9 px. No level line, no pane: the cause was a knee the old solve stood up at the crest; it is now a low arch (film\'s machine only).',INK),
 W1,TT])
# 2 mouth at real size + sweat
def s2():
    W=1140; fs=11; lh=15
    head=wrap([(HEAD+ID,INK),
     ('SHEET 2 of 7: THE MOUTH AT REAL SIZE on three frames of the pull (2580, 2592, 2600), 380 x 360 cuts of the 1920 frame; below, THE SWEAT at real size (2700, tug second 3.5) beside the approved Nervous panel of references/approved/cursor-acting.png (same scale as it lies in that picture).',INK),
     ('MEND 1: no knot; torn strips fall and lie curled on the tray\'s floor (two here, ten by the end). MEND 2, MEASURED on 2600, rows y 696 and 700, the gap x 1030 to 1044: the floor is 83 and 87 at the far side, 63 and 66 at 8 px from the strip, 42 and 44 at the strip: 20 levels or more within 8 px (grain of the draft about 10); the floor is frosted now and takes the shade. MEND 4: bands of the rules on the strips from the first pull; pieces of the word, in the word\'s ink, once it has passed (sheet 5).',INK),
     ('SWEAT, by my eye: drops on the body read at real size; they are smaller and fewer than on the approved panel, and the beads beside him are few. It is the arrow\'s built nervous look at full strength, not a new effect.',INK),
     W1,TT],W,fs)
    y0=len(head)*lh+8; H=y0+360+400
    o=Image.new('RGB',(W,H),BG); d=ImageDraw.Draw(o)
    for i,(t,c) in enumerate(head): d.text((6,i*lh+4),t,font=F(fs),fill=c)
    for i,f in enumerate([2580,2592,2600]):
        o.paste(Image.open(S%f).convert('RGB').crop((900,400,1280,760)),(i*380,y0))
        d.rectangle((i*380,y0,i*380+34,y0+12),fill=(0,0,0)); d.text((i*380+2,y0),str(f),font=F(10),fill=(255,220,120))
    y=y0+360
    o.paste(Image.open(S%2700).convert('RGB').crop((880,150,1300,550)),(0,y))
    o.paste(Image.open(S%2740).convert('RGB').crop((880,150,1300,550)),(420,y))
    o.paste(Image.open('/home/user/workspace/wjae/references/approved/cursor-acting.png').convert('RGB').crop((110,340,410,740)),(840,y))
    for x,t in ((0,'2700, mine, real size'),(420,'2740, mine, real size'),(840,'approved: Nervous')):
        w=int(d.textlength(t,font=F(10)))+5; d.rectangle((x,y,x+w,y+12),fill=(0,0,0)); d.text((x+2,y),t,font=F(10),fill=(255,220,120))
    assert W*H<=1150000,(W,H)
    o.save('/home/user/workspace/scratch/C/sheetC-2.png',optimize=True); print('sheetC-2',W,H,round(W*H/1e6,3))
s2()
# 3 the start
sheet('sheetC-3.png',[(f,None,None) for f in list(range(2250,2341,10))+list(range(2400,2491,10))+[2496]],274,154,7,[
 (HEAD+ID,INK),
 ('SHEET 3 of 7: THE SLOWER START (item 14) and the way in, whole frames at 274. Rows 1 and 2: every tenth frame 2250 to 2340. Row 2 end and row 3: 2400 to 2490, then the bite (2491) at 2496.',INK),
 ('BEFORE (the join): the section opens at 2214, he leaves at 2220, is on Browse files at 2250 (0.5 s walk) and presses at 2265. NOW: he looks (2221), leaves at 2238, walks 2250 to 2316 (1.1 s) and presses at 2331. The order stands: Browse files, the folder, the drop area, the wind, the shredder, then the arms. The wind is as it was.',INK),
 ('FRAMES MY BEATS NEED: step1.resume 2214 to 2489 (was to 2423), step1.tug 2490 to 2858 (was 2424 to 2798), step1.shredded 2859 to 3263 (was from 2799). Step 1 is as long as before; no cue of another part, no clock, no planned second moved. The tug itself is 272 frames as before (bite 2491 to the loss 2762).',INK),
 W1,TT])
# 4 the drag
sheet('sheetC-4.png',[(f,None,None) for f in range(2764,2825,4)]+[(2826,None,None),(2828,None,None)],300,169,6,[
 (HEAD+ID,INK),
 ('SHEET 4 of 7: THE STRUGGLE WHEN HE IS DRAGGED DOWN (item 17), every fourth frame 2764 to 2828, whole, at 300. The loss 2762: the sheet whips in (to 2769); he flees north (to 2786); he is held on the spot against the pull (to 2798); he slips back (to 2810); he claws forward once (to 2817); he is dragged in tail first (2828). 66 frames, 1.1 s. BEFORE: 0.9 s of one straight slide with no air.',INK),
 ('THE WIND: thin pale streaks that run into the mouth from all round, of the same make and width on screen as the approved wind that carries the paper (item 14: the wind is OK). In a still they are thin sticks; they live 0.22 s each. Sweat stays on him through the drag. Real-size cuts on sheet 6.',INK),
 W1,TT])
# 5 the pass, real size
sheet('sheetC-5.png',[(f,(955,360,1225,760),None) for f in range(2830,2859,4)],270,400,8,[
 (HEAD+ID,INK),
 ('SHEET 5 of 7: SHREDDING IN REAL TIME (item 16), every fourth frame 2830 to 2858 at REAL SIZE (270 x 400 cuts of the 1920 frame). He goes through the cutters tail first from 2828 to 2858 and his strips come out under the cover in the same frames: no wait. BEFORE: he vanished at the slot and a second passed before anything came out. In the cutters he is a second body that only the machine draws (no black shape out of the slot, no strip on the page).',INK),
 W1,TT],fs=11,lh=15)
# 6 drag real size cuts
sheet('sheetC-6.png',[(f,(865,60,1315,560),None) for f in (2776,2796,2816)]+[(2826,(865,520,1315,1020),'2826, the tray')],450,500,4,[
 (HEAD+ID,INK),
 ('SHEET 6 of 7: THE DRAG AT REAL SIZE, 450 x 500 cuts of the 1920 frame: the flight (2776), held against the pull (2796), the claw (2816). The streaks run into the mouth; he wears the scared stone look with sweat on it. Last: THE TRAY at 2826, once the word has passed the cutters (mend 4): the dark blocks on the strips are pieces of the word, the grey bands the rules; the curled pieces on the floor are the torn strips (mend 1).',INK),
 W1,TT])
# 7 lie and zip
sheet('sheetC-7.png',[(f,None,None) for f in list(range(2862,2941,6))+[2950]],320,180,5,[
 (HEAD+ID,INK),
 ('SHEET 7 of 7: AFTER THE CUTTERS, every sixth frame 2862 to 2940 and 2950, whole, at 320. His strips lie in the tray to 2882; the lens goes back out 2874 to 2910; the strips zip together 2882 to 2942 and he is whole on the page; then "Resume received" and the orange Continue as before. The page turn at 3234 is kept.',INK),
 W1,TT])
