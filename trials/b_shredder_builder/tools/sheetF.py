exec(open('/home/user/workspace/scratch/sheetC.py').read().replace("scratch/C/","scratch/F/"))
import sys
C=open('/home/user/workspace/scratch/F/commit.txt').read().strip()
ID='Join cb4be3a6, commit '+C+' (local, agent/c8s-shredder, on the trial borders 0e916278; no push). Draft tier, drawn at 1920. Film only.'
HEAD='WORST JOB APPLICATION EVER, film, step 1 (change note 012 items 15 to 17), after the critic\'s word on sheets D1 to D9. '
W=('WORST OPEN FAULT: the sweat is still small, so item 17 is not met in full; it is the acting helper\'s file (src/cursor/body.ts), his patch is due Wednesday 1:00 PM MT. These frames are drawn with my trial of his file in the tree (the page asks for sweat in the tug and the drag); that trial is not committed and not in the chain. Next: the drag has no arms yet (the arms trial is uncommitted, its sheet follows).',WARN)
TT=(T.split(' (')[0]+'; not mine to mend.',WARN)
which=sys.argv[1:]
CUT='MEASURED, cut run of this commit: strips-zip 2867, resume-received 2906 (was 2942), Continue pressed 3215, page turn 3234, "problems []". tests/b-resume.test.ts alone: "Tests 3 passed (3)", "vitest EXIT 0" (the 5.4 s rule is not lowered; the message stands 5.463 s). "tsc EXIT 0".'
if '1' in which:
  sheet('sheetF-1.png',[(f,(960,675,1190,945),None) for f in range(2862,2891,2)],230,270,5,[
   (HEAD+ID,INK),
   ('SHEET F1, ask (f): HIS ZIP at real size (230 x 270 cuts of the 1920 frame: the tray), every second frame 2862 to 2890. His strips lie in the tray (2862 to 2866); from 2867 they swing into a brush hinged at the end of his tail, spread at the tip (2868 to 2876); the brush closes from the tail to the tip (2876 to 2886); at 2888 he is one arrow with his dark rim, the seams of the strips still showing, and from 2890 he is whole, the lens still at the machine (see F3b). The message comes on 18 frames after 2888 and 16 after 2890. STATED from the code: the gathering takes 20 frames (2867 to 2887), the closing 16 of them. '+CUT,INK),
   ('BY MY EYE: it reads as strips drawn together from the tail up, where D7 was one step; the strips\' dark rims make the brush busy, and the short wing strips swing more than they close. Not below the bar; 7.',INK),
   W,TT],fs=10,lh=13)
if '2' in which:
  sheet('sheetF-2.png',[(2888,None,None),(2906,None,None)],960,540,1,[
   (HEAD+ID+' SHEET F2, ask (f): whole frames at 960. 2888: he is one arrow in the tray (the seams still show in this frame), the lens still at the machine (it goes out 2888 to 2924). 2906: "Resume received" comes on, 18 frames after 2888 (was 6); the double edge on the words is the draft tier\'s two samples on a moving lens. '+CUT,INK),
   (W[0]+' '+TT[0],WARN)],fs=10,lh=12)
if '3' in which:
  sheet('sheetF-3.png',[(2924,None,None)]+[],960,540,1,[
   (HEAD+ID+' SHEET F3, ask (f): whole frame 2924 at 960, the lens out: the message stands, he lies whole in the tray and sags (the tired look the join has there, eased in by the plan\'s own cue instead of put on in one step); he drags himself off the tray from about 2934 and the machine goes back into the page from 2978 (sheets F9 and F10).',INK),
   W,TT],fs=10,lh=13)
if '3b' in which:
  K={2888:(1090,800),2892:(1074,817),2896:(1022,817),2898:(975,828),2902:(864,842),2906:(794,868)}
  def at(f):
    ks=sorted(K); 
    for a,b in zip(ks,ks[1:]):
      if a<=f<=b:
        u=(f-a)/(b-a); return (round(K[a][0]+(K[b][0]-K[a][0])*u), round(K[a][1]+(K[b][1]-K[a][1])*u))
  def box(f):
    x,y=at(f); return (x-115,y-140,x+115,y+140)
  sheet('sheetF-3b.png',[(f,box(f),None) for f in range(2888,2907,2)],230,280,5,[
   (HEAD+ID+' SHEET F3b, ask (f): WHOLE, THEN THE SAG, at real size (230 x 280 cuts that follow him; the lens is going out, so he grows smaller), every second frame 2888 to 2906. 2888 is the last frame of the closing (the seams of the strips still show), from 2890 he is whole. STATED from the code: the tired look is asked for 2 frames after he is whole and comes on by the figure\'s own easing of a feeling (the acting helper\'s file), not in one step. The message comes on at 2906.',INK),
   (W[0]+' '+TT[0],WARN)],fs=10,lh=13)
G='STATED from the code, seconds from the loss at 2762: first jerk 0.48 to 0.55 (2791 to 2795), he claws back to 0.70, second jerk 0.70 to 0.77 (2804 to 2808), his tail over the throat from there; he slips 5 in 100 of the way toward the nip at 0.85 and 0.95 (2813 and 2819), each within 2 frames, and catches himself; from 1.035 (2824) he is dragged in, tail on the nip at 2828. On each jerk his body is drawn out by 10 in 100 more and springs back. Once the pull has him he thrashes about his tail, which the pull holds, more over the throat.'
if '4' in which:
  sheet('sheetF-4.png',[(f,(600,150,1100,562),None) for f in range(2796,2827,2)],250,206,4,[
   (HEAD+ID+' SHEET F4, asks (c1) to (c3): THE DRAG AS A STRUGGLE, every second frame 2796 to 2826, cuts of 500 x 412 shown at half size. '+G,INK),
   ('BY MY EYE: the two jerks and the thrashing head read; the two slips are small at this size (F6 has them at real size); the scratch pairs (top left of 2796 to 2804, and of 2808 to 2814) read as stray marks, because no hand is seen making them: that is what the arms trial is for. Not below the bar without the arms; 7 at the most.',INK),
   W,TT],fs=10,lh=13)
if '5' in which:
  sheet('sheetF-5.png',[(f,(560,150,1120,650),None) for f in (2800,2808)],560,500,2,[
   (HEAD+ID+' SHEET F5, ask (b): THE STREAKS, real-size cuts (560 x 500) of 2800 and 2808. STATED from the code: no streak is drawn within 30 page px of his length (22 to each side of it and 8 more), which is about 82 px at 1920 from his middle line; none on the plate. The scratch pair of the first hold is at the top left of 2800.',INK),
   (W[0]+' '+TT[0],WARN)],fs=10,lh=13)
if '6' in which:
  sheet('sheetF-6.png',[(f,(840,180,1130,530),None) for f in range(2810,2827,2)],290,350,5,[
   (HEAD+ID+' SHEET F6, asks (c1) and (c2): OVER THE THROAT at real size (290 x 350 cuts), every second frame 2810 to 2826: his tail over the cutters, the two slips (2813 and 2819) and the catch after each, his head thrashing; white chips fly from the nip. BY MY EYE: the slips are there but small beside the thrash; the thrash is 9 turns a second and swings his head 30 to 50 degrees between two tiles, which in motion may read as a shake more than a fight: the weakest point of the drag, 7 at the most; to be judged again with the arms.',INK),
   (W[0]+' '+TT[0],WARN)],fs=10,lh=13)
E='STATED from the code: the machine comes out of the page in 18 frames from the wind-gust at 2419: a seam opens along the line of its mouth, gapes to the outline of the plate, the plate folds out of it with the machine lying flat on it in the dark, comes into the light, and the machine stands up off the plate, its shadow growing, 3.5 in 100 over its size, and settles (2437). ONE DIFFERENCE FROM THE ASK: it stands at 2437, not by 2430, because it starts with the wind and not before it; Brandon\'s order in change note 002 item 3 is the wind, then the shredder. The sheet of paper reaches it at 2467.'
if '7' in which:
  sheet('sheetF-7.png',[(f,None,None) for f in range(2418,2433,2)],480,270,4,[
   (HEAD+ID+' SHEET F7, ask (g): THE SHREDDER\'S ENTRANCE, part 1 of 2, whole frames at 480, every second frame 2418 to 2432; what the code does is stated on sheet F8.',INK),
   (W[0]+' '+TT[0],WARN)],fs=10,lh=12)
if '8' in which:
  sheet('sheetF-8.png',[(f,(540,670,840,970),None) for f in (2422,2424,2426,2428,2430,2432,2434,2438)],300,300,4,[
   (HEAD+ID+' SHEET F8, ask (g): THE ENTRANCE at real size (300 x 300 cuts; the lens is moving in), 2422 to 2438. '+E+' IN THE TILES: the seam gaping, the plate folding out in the dark with the machine flat on it and its word on its cover, into the light, standing up with its shadow. BY MY EYE: it reads as a hatch that opens and a machine that comes up out of the dark, no longer a pop; the fold of the plate (2424) is the weakest frame, two exposures of the draft tier. Not below the bar; 7.',INK),
   W,TT],fs=10,lh=13)
if '9' in which:
  sheet('sheetF-9.png',[(f,None,None) for f in range(2980,2995,2)],480,270,4,[
   (HEAD+ID+' SHEET F9, ask (g): THE LEAVING, whole frames at 480, every second frame 2980 to 2994; what the code does is stated on sheet F10.',INK),
   (W[0]+' '+TT[0],WARN)],fs=10,lh=12)
if '10' in which:
  sheet('sheetF-10.png',[(f,(530,670,830,970),None) for f in (2980,2982,2984,2986,2988,2990,2992,2994)],300,300,4,[
   (HEAD+ID+' SHEET F10, ask (g): THE LEAVING at real size (300 x 300 cuts), 2982 to 2994. STATED from the code: the entrance in reverse over 15 frames from 2978 (72 frames after the message, when he is off the tray): the machine lies down flat on its plate, the dark comes over it, the plate folds into the seam with the tray and the strips in it, the seam shuts. The word SHREDDER goes with its cover. No strip is left on the page. BY MY EYE: clean and legible; quick still at the fold (2990 to 2992). Not below the bar; 7.',INK),
   W,TT],fs=10,lh=13)
