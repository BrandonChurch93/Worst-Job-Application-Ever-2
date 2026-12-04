import sys, json
sys.path.insert(0,'/home/user/workspace/scratch')
import sheetQ as q
q.h.OUT='/home/user/workspace/scratch/AU/'
W=(220,220,220); OR=(255,170,60)
T=json.load(open('/home/user/workspace/scratch/liveT/rows.json'))
pick=[17,21,25,28,30,32]
cells=[]
for r in T:
    s=round(r['time'])
    if s in pick and r['page']=='step1':
        cells.append(('/home/user/workspace/scratch/liveT/'+r['name'],'live site, %d s'%s,'%s: 0 px differ from the same second of commit 928bf136 (switches off).'%r['gag']))
q.row('sheetAU-10.png',cells,520,292,3,[('AU-10. THE LIVE SITE, STEP 1, WITH THE TRIAL TREE (all four switches on, the five mends in, the shared page ink mend in). MEASURED: the playable site run by the bot (keen, seed 20261124, stepped clock), a picture each second, 1920x1080: on all 24 pictures of step 1 (10 s to 33 s) and on the 12 around them 0 px differ from the same run on local commit 928bf136, where every switch is off. Tree c73385a2 over join cb4be3a6, uncommitted.',W),('WHY: the 3D machine, its flare and the mend of the page ink exist only on the film path (filmFrameNow() != null); the site draws its own slot, where the flare is 0, so the shared ink is never touched there. LIMIT: one picture a second, not every frame of the live run. WORST OPEN FAULT OF THE PASS: his body bends like a soft sheet on 2832 and 2835 (the squash of v19, unchanged).',OR)],1)
