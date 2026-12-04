import sys, json
sys.path.insert(0,'/home/user/workspace/scratch')
import sheetQ as q
from PIL import Image, ImageDraw
q.h.OUT='/home/user/workspace/scratch/AC/'
K=sys.argv[1]
P=lambda f:'/home/user/workspace/scratch/keep/%s/frame-%06d-hd-draft.png'%(K,f)
D=json.load(open('/home/user/workspace/scratch/drag21.json'))
W=(220,220,220); OR=(255,170,60)
ID='TRIAL v16 of the drag, behind CINE.on, UNCOMMITTED, on c73385a2 over join cb4be3a6 (agent/c8s-shredder); draft tier (2 samples), drawn 1920x1080. Lens DRAG: still, from the south, 44 degrees off straight down, eye turned 8 degrees east, fov 26.'
def cap(f):
    d=D[str(f)]; s=d['step']
    return 'step %+d,%+d px; in %.0f; head %.0f deg'%(s[0],s[1],max(0,d['sunk']),d['bear'])
notes={2805:'the 3D figure from 2803, tipping', 2811:'BLOW 1, frame 1: head whips 12 deg', 2812:'BLOW 1 lands: 12 page px in', 2813:'strains: leans back up', 2816:'most strain', 2817:'dragged back, 2 frames',
       2819:'BLOW 2, frame 1: head whips 12 deg', 2820:'BLOW 2 lands: 28 page px in', 2824:'most strain', 2827:'taken: his tail unbends', 2828:'going in'}
def cells(fs): return [(P(f),'%d %s'%(f,notes.get(f,'')),cap(f)) for f in fs]
F1='WORST OPEN FAULT: from 2812 he is still nearly as long as the mouth is wide (352 px of him at 960, of which 12 page px are in the cut; the mouth 390 px), so the cutters still look small for him. Second: he has no arms in the drag (put to the Builder by the critic), and the bend of his body at a slip is the acting helper\'s.'
q.row('sheetAC-1.png',cells(range(2805,2817)),320,180,4,[('AC-1. THE DRAG v16, every frame 2805 to 2816, at 320. '+ID,W),('ONE FIGURE from 2803 (the 3D one, lying flat as the page arrow did, then tipped 29 degrees over nine frames about the nip so his stem goes down between the rows): most growth 7.1 percent a frame (2807), length 238 to 352 px at 960 over 2803 to 2812 (COMPUTED). Blow 1 nets 35 right, 120 down at 960; his head whips 33 to 45 degrees on 2811. Under each frame: his tip\'s step at 960, page px of him in the cut, his heading off page north (COMPUTED).',W),(F1,OR)],1)
q.row('sheetAC-2.png',cells(range(2817,2829)),320,180,4,[('AC-2. THE DRAG v16, every frame 2817 to 2828, at 320. '+ID,W),('Blow 2 nets 17 right, 71 down at 960; his head whips 38 to 50.5 degrees on 2819. Between the blows he leans 8 to 11 degrees back toward upright over four frames and is dragged back in two; each tooth jerks him 1.3 page px (5 px at 960) down. THE TURN ON 2827: his tail\'s bend (the acting\'s spring) unwinding from 0.48 rad to 0 over 2823 to 2830, not a turn of mine. THE BLACK STROKE AT THE RIGHT EDGE of sheet AB: the first vent slot of the east cover; the lens is re-aimed, so all five slots and the button are whole on every frame from 2806 (MEASURED).',W),(F1,OR)],1)
q.row('sheetAC-3.png',[(P(2812),'2812 BLOW 1 has landed, whole, at 960',''),(P(2820),'2820 BLOW 2 has landed, whole, at 960','')],960,540,1,[('AC-3. THE TWO BLOWS LANDED, whole at 960. '+ID,W),('Asked b: the stem in the cut, blades of the near row before it, its end not seen. Chips: paper white with a shaded side, 3.4 to 6.2 page px (14 to 25 px at 960 where they face the lens), thrown up and outward for 6 frames. His face stays white; the orange is the mouth\'s light under his wing and on his stem.',W),(F1,OR)],0)
def cut(f,box): return Image.open(P(f)).convert('RGB').crop(box)
import os
os.makedirs('/home/user/workspace/scratch/tmp',exist_ok=True)
B={2812:(680,500,1320,980),2820:(760,560,1400,1040)}
for f,b in B.items(): cut(f,b).save('/home/user/workspace/scratch/tmp/ac4-%d.png'%f)
q.row('sheetAC-4.png',[('/home/user/workspace/scratch/tmp/ac4-2812.png','2812, cut at twice the size of AC-3 (the drawn 1920)','the discs of the near (south) row stand before his stem and his west barb; the stem\'s end is below them, unseen'),('/home/user/workspace/scratch/tmp/ac4-2820.png','2820, cut at twice the size of AC-3 (the drawn 1920)','28 page px in: the stem is gone into the cut, the near row\'s discs before his lower edge')],640,480,2,[('AC-4. PROOF OF THE STEM IN THE CUT: 2812 and 2820 at twice size (the drawn pixels, not enlarged). '+ID,W),(F1,OR)],2)
