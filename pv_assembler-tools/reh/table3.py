# table3.py BOSSFIRST BOSSLAST MODE   (MODE: rehearsal | thursday10 | thursday11)  -> slices at even film frames, equal ESTIMATED time
import sys
BF,BL,mode=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3]
ON=int(sys.argv[4]) if len(sys.argv)>4 else 10
# section starts as frames after the scene's first frame, s a picture (boss helper, MEASURED 17:38Z, its scratch tree on 7b4c3150, scene first 7080)
sec=[(0,2.3),(682,3.0),(857,10.9),(1255,13.8),(1355,8.0),(1721,13.0),(1785,22.2),(2156,18.4),(5871,19.9),(6042,26.0),(6274,84.2),(6574,60.5)]
def c(f):
    r=f-BF; s=sec[0][1]
    for a,v in sec:
        if r>=a: s=v
    return s
fr=[f for f in range(BF,BL+1) if f%2==0]
tot=sum(c(f) for f in fr)
who={'rehearsal':[('effects',.5),('pinball',.5),('wiring',.5),('email',1),('shredder',1),('camera',1),('acting',1),('arena',1),('boss',1)],
     'thursday10':[('effects',1),('pinball',1),('wiring',.5),('email',1),('shredder',1),('camera',1),('acting',1),('arena',1),('boss',1),('preview',1)],
     'thursday12':[('effects',1),('pinball',1),('wiring',.5),('sky',.75),('email',1),('shredder',1),('camera',1),('acting',1),('sound',1),('arena',1),('boss',1),('preview',1)]}[mode]
unit=tot/sum(w for _,w in who); i=0; acc=0; target=0
print(f'boss {BF}-{BL}, even frames {fr[0]}-{fr[-1]}, {len(fr)} pictures, {round(tot/60)} min on one machine, full slice {round(unit/60)} min')
for k,(n,w) in enumerate(who):
    target+=w*unit; first=fr[i]; t=0
    while i<len(fr) and (acc+c(fr[i])/2<=target or k==len(who)-1):
        acc+=c(fr[i]); t+=c(fr[i]); i+=1
    last=fr[i-1]; thr=min(last+2*ON, fr[-1]) if k<len(who)-1 else last
    tt=sum(c(f) for f in range(last+2,thr+1,2))
    print(f'{n}: FIRST {first} LAST {last} THROUGH {thr} | {(last-first)//2+1} own pictures + {(thr-last)//2} on | ESTIMATE {round((t+tt)/60)} min | disk about {round(((thr-first)//2+1)*1.3)} MB')
