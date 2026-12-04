import sys
sys.path.insert(0,'/tmp')
from sheet4lib import sheet
t=[('/tmp/s70-8758.png','8758 NOW (11 frames after the burst): the front crosses the floor between the lens and the far slabs',None),
   ('/tmp/s70-8762.png','8762 NOW: the front has passed the lens and runs away to the right',None),
   ('/tmp/s70-8766.png','8766 NOW: the front far out, thin',None),
   ('/tmp/s65-8755-on.png','8755 BEFORE (cfcdd35d): no ring to be seen',None),
   ('/tmp/s54-8762.png','8762 BEFORE: loose brown dust at the right, no front',None),
   ('/tmp/s65-8770-on.png','8770 BEFORE: nothing',None),
   ('/tmp/s70-8762.png','8762 NOW, 1 to 1',(1120,330,1920,780)),
   ('/tmp/s70-8758.png','8758 NOW, 1 to 1',(380,440,1180,890)),
   ('/tmp/s70-8786.png','8786 NOW (the ring of the first pulse, 12 frames old; drawn at 960 by 540)',None)]
sheet('/tmp/c8s-arena-sheet30-dust-ring.png','ARENA sheet 30: the dust ring at the power-up from the film\'s low lens, in the dark room (my 17940718, own tree without the newest of the wreck helper; draft tier). Top now, middle before, bottom real size.',t,3,800,450)
