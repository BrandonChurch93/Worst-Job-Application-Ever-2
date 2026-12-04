import sys
sys.path.insert(0,'/home/user/workspace/scratch'); sys.path.insert(0,'/home/user/workspace/scratch/plan')
import os; os.chdir('/home/user/workspace/scratch/plan')
import sheetQ as q, plan
q.h.OUT='/home/user/workspace/scratch/AJ/'
W=(220,220,220); OR=(255,170,60)
ID='A PLAN, NOT FILM FRAMES: twelve ROUGH tiles of the longer drag. No frame of the longer drag has been drawn. Each tile: his body as drawn on one draft frame of v19 (2805), moved down and turned by hand, on one plate of the machine drawn at the drag lens set wider, cropped to the planned lens. HIS ARMS AND HANDS ARE SKETCHED BY HAND in the black of the arms of the tug; the film would use the rig of the tug, nothing newly designed. Trial tree c73385a2 over join cb4be3a6; local commit 928bf136 (CINE off) on agent/c8s-shredder-on-wire.'
PLAN='FRAMES with the length switch ON (72 frames more, off until taken): the drag 2800 to 2901 where it is 2800 to 2829; the pass through the cutters 2902 to 2933 where it is 2830 to 2861, its own 32 frames unchanged; Line 3 at 3022 where it is 2950. With the switch off nothing moves. DEPTH, page px of his 74 under the lip, never less than the frame before: blow 1 (2799, 2800) 12; BRACE teeth 2806, 2812, 2818, 2824 to 20; blow 2 (2831, 2832) 28; SLIP teeth 2838, 2844, 2850, 2856, 2862 to 35.5; blow 3 (2867, 2868) 42, over half; CAUGHT teeth 2874, 2880, 2886, 2892 to 46; hands go 2896 and 2901; hand-over at 46 of 74, the pass takes the last 28. LENS: the drag lens, one eased move 8 in 100 nearer over 2800 to 2901, its aim sinking with him; no cut; SHREDDER whole on every tile.'
F=sys.argv[1]
cells=[]
for i in range(12):
    Fr,d,deg,arms,words=plan.T[i]; t,k,box=plan.tile(i,(960,540))
    cells.append(('/home/user/workspace/scratch/plan/t/tile-%02d.png'%(i+1),'%d. frame %d'%(i+1,Fr),'%s. In %s px; lens %.1f in 100 nearer.'%(words,('%g'%d),k*8)))
q.row('sheetAJ-1.png',cells,320,180,4,[('AJ-1. THE LONGER DRAG, PLAN IN TWELVE ROUGH TILES at 320. '+ID,W),(PLAN,W),(F,OR)],3)
for n,i,name in ((2,2,'BRACE'),(3,5,'SLIP'),(4,10,'CAUGHT')):
    c=cells[i]
    q.row('sheetAJ-%d.png'%n,[(c[0],'tile '+c[1]+', whole at 960',c[2])],960,540,1,[('AJ-%d. POSE %s, tile %d whole at 960. '%(n,name,i+1)+ID,W),(F,OR)],2)
