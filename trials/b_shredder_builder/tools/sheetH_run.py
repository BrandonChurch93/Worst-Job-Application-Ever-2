from sheetH import *
ID='Join cb4be3a6, commit c73385a2 plus an UNCOMMITTED trial behind one switch (the lens and the mouth\'s light of the fight; the wire arms are OFF; my sweat trial of the acting helper\'s file is on in both). Draft tier (2 samples a frame), drawn at 1920. Film only. No push. No beat\'s length changed, no second added, no new word. tests/b-video.test.ts fails on the clean join too (not this scene\'s).'
TITLE='WORST JOB APPLICATION EVER, film, step 1, the shredder scene. FIRST DRAWN SHEET after the plan sheet (the critic\'s ask of 1:02 AM MT December 2), for Brandon\'s "should be much more cinematic". A trial, nothing ruled.'
fall=[
 (2486,'2486','The film\'s own lens, straight down. The warm light in the mouth burns from when the machine stands.'),
 (2488,'2488','The same. The sheet lies on the mouth.'),
 (2490,'2490','The last frame before the bite.'),
 (2492,'2492','THE BITE (2491): the cutters take the sheet, the lens begins to fall.'),
 (2494,'2494','The fall: 3 frames in. The view tips; the machine gets its height.'),
 (2496,'2496','5 frames in. The words of the drop zone are out of the picture.'),
 (2498,'2498','7 frames in: his arms are out, the sheet is taut.'),
 (2500,'2500','9 frames in.'),
 (2502,'2502','11 frames in.'),
 (2504,'2504','13 frames in.'),
 (2506,'2506','The low view stands (from 2505): the fall took 14 frames.'),
 (2508,'2508','It drifts in slowly until the first haul (2525), where the framing changes.'),
]
for n,part in ((1,fall[:6]),(2,fall[6:])):
    grid('sheetH-%d.png'%n,part,480,270,3,[
     (TITLE+' Sheet H%d of 6: THE FALL OF THE LENS AT THE BITE, every second frame %d to %d, each 480 wide.'%(n,part[0][0],part[-1][0]),INK),
     ('WORST OPEN FAULT: in the low wide view he stands behind the sheet he holds and is smaller than the machine; the machine still reads as a desk appliance. STATED: until 2491 the lens is the film\'s own; from 2491 it falls within 14 frames (eased out) to tilt 44 degrees off straight down, 428 px from the mouth, angle of view 28. The page is NOT shaded; the only new light is a small warm one inside the mouth (reach 66 page px), stronger while the cutters pull.',WARN),
     (ID,CAP)],cl=2)
W1=('WORST OPEN FAULT on this frame: ',WARN)
common=[('MEASURED: the brightest 3 in 100 of the pixels round him, RGB, new then as now.',CAP)]
beside('sheetH-3.png',2493,(999,154),(1065,459),(1040,220),[
 (TITLE+' Sheet H3 of 6: frame 2493, two frames after the bite, the lens 2 frames into its fall.',INK),(ID,CAP)],
 [('WORST OPEN FAULT: at 2493 the picture is still nearly the old one; the fall is only felt from 2494 (see H1). The bite has no flash or jolt of its own besides the lens.',WARN),
  ('MEASURED: the brightest 3 in 100 of the pixels round him: new (251,250,248), as now (250,249,246).',CAP),
  ('STATED: the light in the mouth is on from when the machine stands and flares with each haul; the sheet and the cheeks\' inner faces take it, he does not (it reaches 66 px).',CAP)])
beside('sheetH-4.png',2700,(1060,350),(952,644),(1130,300),[
 (TITLE+' Sheet H4 of 6: frame 2700, the fourth haul (2688) just past; the fifth framing of the fight (low, from the south-west, rolled 5 degrees).',INK),(ID,CAP)],
 [('WORST OPEN FAULT: the light in the mouth reads as flat orange squares between the cutters and under the cover, not as a glow deep inside; he is larger than the real-size cut (about 450 px); his arms are thin black cords from here (the acting helper\'s figure, as approved).',WARN),
  ('MEASURED: the brightest 3 in 100 of the pixels round him: new (244,242,239), as now (241,241,241).',CAP),
  ('STATED: six framings between 2505 and 2762, changed within 8 frames on each haul (2525, 2579, 2633, 2688, 2742), drifting in between. He is 300 px or more wide in each but the first. No word of the drop zone is in the picture from 2496 on.',CAP)])
beside('sheetH-5.png',2766,(1034,182),(940,584),(1110,294),[
 (TITLE+' Sheet H5 of 6: frame 2766, four frames after the loss (2762): the sheet\'s last end whips in and takes his hands with it (he lets go at 2769); the lens is knocked back 60 px and rings.',INK),(ID,CAP)],
 [('WORST OPEN FAULT: he reads grey: thrown back he is seen edge on, his dark rim to the lens. The scraps in the tray are plain flakes. The letters of the sheet are doubled (2 samples a frame at this tier).',WARN),
  ('MEASURED: the brightest 3 in 100 of the pixels round him: new (243,241,236), as now (242,242,240).',CAP),
  ('STATED: the burst is 40 slivers 5 to 17 px long, gone within 25 frames (by 2788), thrown low toward the tray, none over him.',CAP)])
beside('sheetH-6.png',2806,(738,316),(1316,666),(855,338),[
 (TITLE+' Sheet H6 of 6: frame 2806, the drag: the second jerk (2804 to 2808).',INK),(ID,CAP)],
 [('WORST OPEN FAULT: the drag itself is as ruled below the bar on c73385a2 (a stiff sign turned about a pin; the mends follow); the streaks of the draught read as white scratches on the page from this near.',WARN),
  ('MEASURED: the brightest 3 in 100 of the pixels round him: new (253,253,252), as now (249,248,245).',CAP),
  ('STATED: no wire arms. All loose scraps and streaks run to the mouth from 2790 on. The cutters are bare and turning; the light in the mouth is weak here because it is turned down as he comes near (so he takes no tint).',CAP)])
