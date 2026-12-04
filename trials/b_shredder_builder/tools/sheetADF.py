import sys, json
sys.path.insert(0,'/home/user/workspace/scratch')
import sheetQ as q
q.h.OUT='/home/user/workspace/scratch/AD/'
P=lambda f:'/home/user/workspace/scratch/keep/cine30/frame-%06d-hd-draft.png'%f
D=json.load(open('/home/user/workspace/scratch/drag23.json'))
W=(220,220,220); OR=(255,170,60)
N={2784:'lens FLED; he is held out west',2786:'the flight west ends',2789:'hold ends (3 frames)',2790:'PAGE JERK 1, lens moving to DRAG',2792:'page jerk 1 ends',2793:'CLAWS BACK, the one frame',2794:'PAGE JERK 2: the 3D figure, tipping',2798:'lens DRAG, still from here',2799:'BLOW 1, frame 1',2800:'BLOW 1 lands: 12 page px in',2801:'STRAIN 1: leans back',2805:'leaned 14 deg, held',2806:'tooth jerk',2810:'tooth jerk',2812:'last frame of strain 1',2813:'BLOW 2, frame 1',2814:'BLOW 2 lands: 28 page px in',2815:'STRAIN 2: leans back',2819:'leaned 15 deg more, held',2820:'tooth jerk',2824:'tooth jerk',2826:'last frame of strain 2',2827:'TAKEN',2829:'last frame of the drag',2830:'THE PASS starts (unmoved)'}
def cap(f):
    d=D[str(f)]; s=d['step']
    return 'his tip\'s step from the frame before, at 960: %+d,%+d px; page px of him in the cut: %.0f; heading %.0f degrees off page north (COMPUTED)'%(s[0],s[1],max(0,d['sunk']),d['bear'])
fs=list(range(2784,2831)); n=0
for i in range(0,len(fs),2):
    n+=1; pair=fs[i:i+2]
    q.row('sheetAD-F%02d.png'%n,[(P(f),'%d %s'%(f,N.get(f,'')),cap(f)) for f in pair],960,540,1,[('AD-F%02d of 24. THE DRAG v17, every frame 2784 to 2830 whole at 960 (asked by the Builder): %s. TRIAL behind CINE.on, UNCOMMITTED, on c73385a2 over join cb4be3a6 (agent/c8s-shredder); draft tier (2 samples), drawn 1920x1080.'%(n,' and '.join(map(str,pair))),W),(sys.argv[1],OR)],1)
