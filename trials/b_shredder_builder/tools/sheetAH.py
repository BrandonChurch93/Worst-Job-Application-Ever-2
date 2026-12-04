import sys, json
sys.path.insert(0,'/home/user/workspace/scratch')
import sheetQ as q
from PIL import Image
q.h.OUT='/home/user/workspace/scratch/AH/'
P=lambda f:'/home/user/workspace/scratch/keep/cine35/frame-%06d-hd-draft.png'%f
D=json.load(open('/home/user/workspace/scratch/drag26.json'))
S=json.load(open('/home/user/workspace/scratch/shake35.json'))
G=json.load(open('/home/user/workspace/scratch/glow35.json'))
W=(220,220,220); OR=(255,170,60)
ID='TRIAL v19b of the drag, behind CINE.on, UNCOMMITTED, on c73385a2 over join cb4be3a6 (agent/c8s-shredder); draft tier (2 samples), drawn 1920x1080. Lens DRAG: still from 2800 (knocked down from BRINK on 2798 to 2800), from the south, 44 degrees off straight down, eye 8 degrees east of south, fov 26.'
def cap(f):
    d=D[str(f)]; k=S.get(str(f)); g=G.get(str(f))
    return 'in %.1f%s%s'%(max(0,d['sunk']),'; machine %+d,%+d'%(k[0],k[1]) if k else '','; mouth red %d'%g if g is not None else '')
notes={2798:'BRINK; knock starts',2799:'BLOW 1, frame 1',2800:'BLOW 1 lands; lens still from here',2801:'STRAIN 1',2806:'TOOTH 1: deeper, shavings, lurch, glow',2810:'TOOTH 2',2812:'last frame of strain 1',2813:'BLOW 2, frame 1',2814:'BLOW 2 lands',2815:'STRAIN 2',2820:'TOOTH 3',2824:'TOOTH 4',2826:'last frame of strain 2',2827:'TAKEN',2829:'the pass takes over',2830:'pass, unmoved'}
def cells(fs): return [(P(f),'%d %s'%(f,notes.get(f,'')),cap(f)) for f in fs]
F1=sys.argv[1]
U='Under each frame: the page px of him in the cut (COMPUTED from the probe); the machine\'s step at 960 from the frame before, sideways and down (MEASURED by matching the east housing); the mean red level, 0 to 255, of the mouth east of him (MEASURED on one fixed box of the frame, 1150 to 1520 by 600 to 860 at 1920).'
q.row('sheetAH-1.png',cells(range(2798,2810)),320,180,4,[('AH-1. THE DRAG v19, every frame 2798 to 2809, at 320. '+ID,W),('THE DEPTH ONLY GROWS (ask a): 12 after blow 1, 14.5 and 17 on the teeth 2806 and 2810, 28 after blow 2, 30.5 and 33 on the teeth 2820 and 2824, 36 on 2829, where the pass takes him over as before. He does not come back between. '+U,W),(F1,OR)],1)
q.row('sheetAH-2.png',cells(range(2810,2822)),320,180,4,[('AH-2. THE DRAG v19, every frame 2810 to 2821, at 320. '+ID,W),('THE MOUTH (ask c): on each tooth frame the discs lurch about 30 degrees and about 15 the frame after (5 a frame between), and the heat in the mouth is twice as bright for those two frames: the red of the mouth rises 17 to 22 levels on the teeth 2806, 2810 and 2820 and 11 to 15 on 2824 (MEASURED). 2812 (ask f): the shake of blow 2 no longer starts a frame early. '+U,W),(F1,OR)],1)
q.row('sheetAH-3.png',cells(range(2822,2831)),320,180,4,[('AH-3. THE DRAG v19, every frame 2822 to 2830, at 320. '+ID,W),('THE SHAVINGS (ask b): five on each tooth frame, wound ribbons of unlike size, off-white outside and grey inside, flung up and to the sides and a little north, falling back between the discs within seven to eight frames; none on the word. '+U,W),(F1,OR)],1)
B=(640,430,1280,790)
for n,(a,b) in (('4',(2806,2807)),('5',(2820,2821))):
    cs=[]
    for f in (a,b):
        Image.open(P(f)).convert('RGB').crop(B).save('/home/user/workspace/scratch/tmp/ah-%d.png'%f)
        cs.append(('/home/user/workspace/scratch/tmp/ah-%d.png'%f,'%d, the drawn pixels'%f,'tooth frame' if f==a else 'the frame after'))
    q.row('sheetAH-%s.png'%n,cs,640,360,2,[('AH-%s. THE SHAVINGS AT THE DRAWN SIZE (1920, not enlarged): %d and %d. '%(n,a,b)+ID,W),('Each shaving is a ribbon 1.7 page px wide at its start (about 6 px at 960 when it faces the eye), narrowing to half, wound 1 to 1.7 turns at a radius of 1.4 to 3.4 page px; five on each tooth frame, gone within 7 to 8 frames. Second make: the first (0.95 wide, tighter) read as wire springs.',W),(F1,OR)],1)
q.row('sheetAH-6.png',[(P(2806),'2806 TOOTH 1, whole at 960',''),(P(2812),'2812 whole at 960: last frame of strain 1, with the mend','')],960,540,1,[('AH-6. 2806 AND 2812 WHOLE AT 960 (asks c and f). '+ID,W),(F1,OR)],0)
