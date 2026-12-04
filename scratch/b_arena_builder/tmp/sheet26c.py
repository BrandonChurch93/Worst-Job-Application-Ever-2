from PIL import Image
import numpy as np, sys
sys.path.insert(0,'/tmp')
from sheet4lib import sheet
def m(p):
    a=np.asarray(Image.open(p).convert('RGB')).astype(float)
    return (0.2126*a[:,:,0]+0.7152*a[:,:,1]+0.0722*a[:,:,2]).mean()
rows=[('/tmp/s46-10250-on.png','BEFORE (sheet 25 tree): all on'),('/tmp/s46-10250-crust.png','BEFORE: my seam lava, joints, pools, marks off'),('/tmp/s46-10250-lake.png','BEFORE: my lake under the floor off'),('/tmp/s46-10250-scorch.png','BEFORE: my scorch off'),
('/tmp/s46-10250-standing.png','BEFORE: all that stands of mine off'),('/tmp/s46-10250-allmine.png','BEFORE: all my lava off'),('/tmp/s47-10250-wounds.png','spill drawn back: arena-wounds off'),('/tmp/s48-10250-w-marks.png','arena-wounds off and my drop blots off'),
('/tmp/s48-10250-w-pools.png','arena-wounds off and my pools off'),('/tmp/s47-10250-woundsmine.png','arena-wounds and all my lava off'),('/tmp/s49-10250-on.png','NOW (pools and blots pale with the day): all on'),('/tmp/s49-10250-wounds.png','NOW: arena-wounds off')]
tiles=[(p,'%s: mean %.1f'%(l,m(p)),None) for p,l in rows]
for p,l in rows: print(l, round(m(p),1))
sheet('/tmp/c8s-arena-sheet26c-10250-switches.png','ARENA sheet 26c: 10250 with layers switched off, 960 by 540, the film\'s own lens (it looks nearly straight down here), full day. My tree, not the join. Mean of 0.2126 R + 0.7152 G + 0.0722 B.',tiles,4,480,270)
