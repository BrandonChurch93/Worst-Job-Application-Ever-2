import sys, json
sys.path.insert(0,'/home/user/workspace/scratch')
import sheetQ as q
from PIL import Image
q.h.OUT='/home/user/workspace/scratch/AD/'
K=sys.argv[1]
P=lambda f:'/home/user/workspace/scratch/keep/%s/frame-%06d-hd-draft.png'%(K,f)
D=json.load(open('/home/user/workspace/scratch/drag23.json'))
W=(220,220,220); OR=(255,170,60)
ID='TRIAL v17 of the drag, behind CINE.on, UNCOMMITTED, on c73385a2 over join cb4be3a6 (agent/c8s-shredder); draft tier (2 samples), drawn 1920x1080. Lens DRAG: still from 2798, from the south, 44 degrees off straight down, eye 8 degrees east of south, fov 26.'
def cap(f):
    d=D[str(f)]; s=d['step']
    return 'step %+d,%+d px; in %.0f; head %.0f deg'%(s[0],s[1],max(0,d['sunk']),d['bear'])
notes={2793:'claws back, 1 frame',2794:'JERK 2: the 3D figure, tipping',2798:'lens still from here',2799:'BLOW 1, frame 1',2800:'BLOW 1 lands: 12 page px in',2801:'STRAIN 1: leans back',2805:'leaned 14 deg, held',2806:'tooth: jerked down',2810:'tooth: jerked down',2812:'last frame of strain 1',
       2813:'BLOW 2, frame 1',2814:'BLOW 2 lands: 28 page px in',2815:'STRAIN 2: leans back',2819:'leaned 15 deg, held',2820:'tooth: jerked down',2824:'tooth: jerked down',2826:'last frame of strain 2',2827:'TAKEN',2828:'going in'}
def cells(fs): return [(P(f),'%d %s'%(f,notes.get(f,'')),cap(f)) for f in fs]
F1=sys.argv[2] if len(sys.argv)>2 else 'WORST OPEN FAULT: (to be named)'
T='NO FRAME ADDED and none after 2829 moved: 12 frames are taken from the part on the page (the hold out west 6 frames to 3, the claw-back 7 to 1). Blow 1 lands on 2800 (was 2812), blow 2 on 2814 (was 2820); each strain 12 frames (was 4).'
U='Under each frame: his tip\'s step at 960, the page px of him in the cut, his heading off page north (COMPUTED from the probe).'
q.row('sheetAD-1.png',cells(range(2793,2805)),320,180,4,[('AD-1. THE DRAG v17, every frame 2793 to 2804, at 320. '+ID,W),(T+' One figure from 2794, tipped over seven frames: most growth 8.1 percent a frame (2797). Blow 1 nets 48 right, 116 down at 960; his tip goes 13 px left on its first frame (was 40). '+U,W),(F1,OR)],1)
q.row('sheetAD-2.png',cells(range(2805,2817)),320,180,4,[('AD-2. THE DRAG v17, every frame 2805 to 2816, at 320. '+ID,W),('STRAIN 1 (2801 to 2812): he leans back 14 degrees over five frames and is held there, trembling 2 degrees on alternate frames; a tooth jerks him 2.8 page px (12 to 14 px down at 960) on 2806 and 2810 and he creeps back over three frames. Blow 2 nets 14 right, 73 down; his tip goes 4 px left on its first frame (was 28). '+U,W),(F1,OR)],1)
q.row('sheetAD-5.png',cells(range(2817,2829)),320,180,4,[('AD-5. THE DRAG v17, every frame 2817 to 2828, at 320. '+ID,W),('STRAIN 2 (2815 to 2826): he leans a further 15 degrees back and is held, trembling; teeth on 2820 and 2824. Taken 2827 to 2829 as before; the pass starts on 2830, unmoved. '+U,W),(F1,OR)],1)
q.row('sheetAD-3.png',[(P(2800),'2800 BLOW 1 has landed, whole, at 960',''),(P(2814),'2814 BLOW 2 has landed, whole, at 960','')],960,540,1,[('AD-3. THE TWO BLOWS LANDED, whole at 960. '+ID,W),('Chips: thrown east and west across the mouth, low, over its dark and its orange; the three largest of each blow 5.2 to 7.4 page px (20 to 30 px at 960), from the blow\'s second frame, 6 frames at most. The round dimples on his face are his beads of sweat (item 17), the acting helper\'s make.',W),(F1,OR)],0)
B={2800:(680,500,1320,980),2814:(760,560,1400,1040)}
for f,b in B.items(): Image.open(P(f)).convert('RGB').crop(b).save('/home/user/workspace/scratch/tmp/ad4-%d.png'%f)
q.row('sheetAD-4.png',[('/home/user/workspace/scratch/tmp/ad4-2800.png','2800, cut at twice the size of AD-3 (the drawn 1920)','the near (south) row\'s discs before his stem and west barb; the stem\'s end below them, unseen'),('/home/user/workspace/scratch/tmp/ad4-2814.png','2814, cut at twice the size of AD-3 (the drawn 1920)','28 page px in: the stem gone into the cut, the near row\'s discs before his lower edge')],640,480,2,[('AD-4. THE STEM IN THE CUT AND THE CHIPS: 2800 and 2814 at twice size (the drawn pixels, not enlarged). '+ID,W),(F1,OR)],2)
