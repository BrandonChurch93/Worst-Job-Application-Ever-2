import sys
sys.path.insert(0,'/home/user/workspace/scratch')
import sheetQ as q
q.h.OUT='/home/user/workspace/scratch/AI/'
P=lambda f:'/home/user/workspace/scratch/keep/cine36/frame-%06d-hd-draft.png'%f
W=(220,220,220); OR=(255,170,60)
ID='TRIAL behind CINE.on, UNCOMMITTED, on c73385a2 over join cb4be3a6 (agent/c8s-shredder); draft tier (2 samples), drawn 1920x1080.'
F=sys.argv[1]
n={2784:'lens FLED reached',2787:'gliding to BRINK',2790:'jerk 1',2794:'jerk 2, tipping',2797:'word wholly out',2798:'BRINK; the knock starts in this frame',2799:'BLOW 1, frame 1: word whole',2800:'BLOW 1 lands: lens DRAG, still from here'}
fs=[2784,2787,2790,2791,2792,2793,2794,2795,2796,2797,2798,2799,2800]
q.row('sheetAI-1.png',[(P(f),'%d %s'%(f,n.get(f,'')),'') for f in fs[1:]],320,180,4,[('AI-1. SHREDDER COMES IN ONCE (the Builder\'s point 5a of 8:45 AM): 2787 and every frame 2790 to 2800, at 320. '+ID,W),('One eased move from lens FLED (2784) to lens BRINK (2798): the same eye as DRAG (from the south, 44 degrees, 8 east of south, 318 away, fov 26) aimed 19 page px higher, the cutters in and the word below the bottom edge. Then the lens is knocked down with him in two frames, 2798 to 2800, to lens DRAG, which is still from 2800 (was from 2798). SEEN: the word is wholly out on 2787 to 2797; 2798 is the first smear frame of the knock and carries the word\'s ghost cut by the bottom edge (one frame, inside the move); whole on 2799 and 2800.',W),(F,OR)],0)
q.row('sheetAI-2.png',[(P(2798),'2798, whole at 960: first smear frame of the knock',''),(P(2799),'2799, whole at 960: BLOW 1, frame 1','')],960,540,1,[('AI-2. THE TWO FRAMES OF THE KNOCK, 2798 and 2799, whole at 960. '+ID,W),(F,OR)],0)
