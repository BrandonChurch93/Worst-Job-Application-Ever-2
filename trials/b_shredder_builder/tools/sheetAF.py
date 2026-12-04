import sys, json
sys.path.insert(0,'/home/user/workspace/scratch')
import sheetQ as q
from PIL import Image
q.h.OUT='/home/user/workspace/scratch/AF/'
P=lambda f:'/home/user/workspace/scratch/keep/cine32/frame-%06d-hd-draft.png'%f
RV=lambda f:'/home/user/workspace/scratch/keep/cine32/frame-%06d-hd-review.png'%f
D=json.load(open('/home/user/workspace/scratch/drag25.json'))
S=json.load(open('/home/user/workspace/scratch/shake32.json'))
W=(220,220,220); OR=(255,170,60)
ID='TRIAL v18 of the drag, behind CINE.on, UNCOMMITTED, on c73385a2 over join cb4be3a6 (agent/c8s-shredder); draft tier (2 samples), drawn 1920x1080. Lens DRAG: still from 2798, from the south, 44 degrees off straight down, eye 8 degrees east of south, fov 26.'
def cap(f):
    d=D[str(f)]; s=d['step']; k=S.get(str(f))
    return 'he %+d,%+d; in %.0f%s'%(s[0],s[1],max(0,d['sunk']),'; machine %+d,%+d'%(k[0],k[1]) if k else '')
notes={2788:'held out west',2790:'JERK 1',2793:'no claw-back: jerk 1 ends',2794:'JERK 2: the 3D figure, tipping',2798:'lens still from here',2799:'BLOW 1, frame 1: shake full',2800:'BLOW 1 lands',2801:'STRAIN 1',2802:'shake dying',2806:'TOOTH: jerk, curls, lurch',2810:'TOOTH: jerk, curls, lurch',2812:'last frame of strain 1',
       2813:'BLOW 2, frame 1: shake full',2814:'BLOW 2 lands',2815:'STRAIN 2',2816:'shake dying',2820:'TOOTH: jerk, curls, lurch',2824:'TOOTH: jerk, curls, lurch',2826:'last frame of strain 2',2827:'TAKEN',2829:'the pass takes over: sweat stays',2830:'pass, unmoved'}
def cells(fs): return [(P(f),'%d %s'%(f,notes.get(f,'')),cap(f)) for f in fs]
F1=sys.argv[1]
U='Under each frame: his tip\'s step at 960 and the page px of him in the cut (COMPUTED from the probe); the machine\'s step at 960, sideways and up or down (MEASURED on these frames by matching the east housing).'
SH='THE SHAKE TURNED ROUND, MEASURED: 13 to 21 px sideways and 3 to 8 up or down on the blow frames (2799 to 2801, 2813 to 2815), dying over four frames (13, 9, 6, 4), then 2 to 4 px sideways and 0 to 2 up or down through the holds (v17: 9 to 13 in the holds, 1 to 3 on blow 2).'
q.row('sheetAF-1.png',cells(range(2790,2802)),320,180,4,[('AF-1. THE DRAG v18, every frame 2790 to 2801, at 320. '+ID,W),('THE CLAW-BACK IS OUT (the Builder, 7:50 and 8:00 AM): held out west to 2789, jerk 1 2790 to 2793, jerk 2 with the tipping 2794 to 2798. No frame added, none after 2829 moved. '+U,W),(F1,OR)],1)
q.row('sheetAF-2.png',cells(range(2802,2814)),320,180,4,[('AF-2. THE DRAG v18, every frame 2802 to 2813, at 320. '+ID,W),(SH+' '+U,W),(F1,OR)],1)
q.row('sheetAF-3.png',cells(range(2814,2826)),320,180,4,[('AF-3. THE DRAG v18, every frame 2814 to 2825, at 320. '+ID,W),('THE MACHINE ANSWERS on each tooth frame (2806, 2810, 2820, 2824): three thin white curls are thrown low over the cutters, two to one side and one to the other, four frames each, clear of the word; the cutters lurch about 30 degrees on that frame and labour about 5 degrees a frame between (v17: 19 to 34 degrees a frame, a strobe). '+U,W),(F1,OR)],1)
q.row('sheetAF-4.png',cells(range(2826,2831)),320,180,4,[('AF-4. THE DRAG v18, every frame 2826 to 2830, at 320. '+ID,W),('2829: his sweat stays as the pass takes over and dries over nine frames (v17: gone in one frame). 2829, 2830: nothing on SHREDDER (v17: the pass\'s first strips stood up at the cover\'s lip over the E; they are held low now). The pass itself is unmoved. '+U,W),(F1,OR)],1)
B=(640,420,1280,780)
cs=[]
for f in (2806,2807,2820,2821):
    Image.open(P(f)).convert('RGB').crop(B).save('/home/user/workspace/scratch/tmp/af5-%d.png'%f)
    cs.append(('/home/user/workspace/scratch/tmp/af5-%d.png'%f,'%d, the drawn pixels'%f,'tooth frame' if f in (2806,2820) else 'the frame after'))
q.row('sheetAF-5.png',cs,640,360,2,[('AF-5. THE CURLS AT REAL SIZE (the drawn 1920, not enlarged): tooth frames 2806 and 2820 and the frame after each. '+ID,W),('Each curl is three slivers end to end, 1.1 page px wide, bent 0.8 radians where they meet, from where his stem meets the discs. The round dimples on his face are his beads of sweat (item 17), the acting helper\'s make.',W),(F1,OR)],1)
q.row('sheetAF-6.png',[(P(2829),'2829 whole at 960: the pass takes over under the still lens',''),(P(2830),'2830 whole at 960','')],960,540,1,[('AF-6. 2829 AND 2830 WHOLE AT 960: the word and the sweat (ask d). '+ID,W),('SHREDDER whole, nothing on it; the beads still on his face. The doubled housing on 2829 is the pass\'s own shake at draft (two samples).',W),(F1,OR)],0)
C=(900,480,1300,700)
cs=[]
for f in (2808,2809,2810,2811):
    Image.open(P(f)).convert('RGB').crop(C).resize((640,352),Image.LANCZOS).save('/home/user/workspace/scratch/tmp/af9-%d.png'%f)
    cs.append(('/home/user/workspace/scratch/tmp/af9-%d.png'%f,'%d, enlarged 1.6 times'%f,'TOOTH: the lurch' if f==2810 else 'labouring'))
q.row('sheetAF-9.png',cs,640,352,2,[('AF-9. DO THE CUTTERS TURN (ask b): the discs east of his barb on 2808 to 2811, enlarged 1.6 times. '+ID,W),('They turn. The mark: the bright, brown and dark bands on each disc\'s rim (its hooked teeth and their faces) stand at another height on each frame, a small step on 2809 and 2811 and a large one on 2810, the tooth frame.',W),(F1,OR)],1)
import os
if os.path.exists(RV(2799)):
    RID='REVIEW TIER, by the Builder\'s word of 8:00 AM for these four frames only. TRIAL v18 of the drag, behind CINE.on, UNCOMMITTED, on c73385a2 over join cb4be3a6 (agent/c8s-shredder); drawn 1920x1080. Lens DRAG, still.'
    q.row('sheetAF-7.png',[(RV(2799),'2799 BLOW 1, frame 1, whole at 960, review tier',''),(RV(2800),'2800 BLOW 1 lands, whole at 960, review tier','')],960,540,1,[('AF-7. BLOW 1 AT THE REVIEW TIER (ask c): 2799 and 2800 whole at 960. '+RID,W),('Four frames at 960 are over the sheet limit of 1.15 megapixels, so the ask is on two sheets, AF-7 and AF-8.',W),(F1,OR)],0)
    q.row('sheetAF-8.png',[(RV(2813),'2813 BLOW 2, frame 1, whole at 960, review tier',''),(RV(2814),'2814 BLOW 2 lands, whole at 960, review tier','')],960,540,1,[('AF-8. BLOW 2 AT THE REVIEW TIER (ask c): 2813 and 2814 whole at 960. '+RID,W),(F1,OR)],0)
