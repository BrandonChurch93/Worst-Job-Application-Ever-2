# table4.py BOSSFIRST BOSSLAST MODE [ON] [SHIFT]  -> slices at even film frames, starts only inside the gaps (wiring 20:29Z, join numbers at boss first 6321; SHIFT moves the gaps if the scene moves)
import sys, bisect
BF,BL,mode=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3]
ON=int(sys.argv[4]) if len(sys.argv)>4 else 10
WARM=int(sys.argv[6]) if len(sys.argv)>6 else 0
SH=int(sys.argv[5]) if len(sys.argv)>5 else BF-6321
gaps=[(6944,8535),(8677,8735),(9391,9479),(9706,9734),(9791,9939),(9991,10061),(10849,10955),(11220,11338),(11677,11784),(12192,13854)]
gaps=[(a+SH,b+SH) for a,b in gaps]
sec=[(0,2.3),(682,3.0),(857,10.9),(1255,13.8),(1355,8.0),(1721,13.0),(1785,22.2),(2156,18.4),(5871,19.9),(6042,26.0),(6274,84.2),(6574,60.5)]
def c(f):
    r=f-BF; s=sec[0][1]
    for a,v in sec:
        if r>=a: s=v
    return s
fr=[f for f in range(BF,BL+1) if f%2==0]
pre=[0]
for f in fr: pre.append(pre[-1]+c(f))
idx={f:i for i,f in enumerate(fr)}
ing=lambda f: any(a+4<=f<=b-4 for a,b in gaps)
ok=[f for f in fr if ing(f) and ing(f-WARM)]   # never a gap's first frame, to stay off a hold's edge
W={'rehearsal':[('effects',.5),('pinball',.5),('sound (wiring if 1600M)',.5),('email',1),('shredder',1),('camera',1),('acting',1),('arena',1),('boss',1)],
   'thursday10':[('effects',1),('pinball',1),('wiring/sound',.5),('email',1),('shredder',1),('camera',1),('acting',1),('arena',1),('boss',1),('preview',1)],
   'thursday11':[('effects',1),('pinball',1),('sky',.75),('email',1),('shredder',1),('camera',1),('acting',1),('sound',1),('arena',1),('boss',1),('preview',1)]}[mode]
import numpy as np
cand=[fr[0]]+ok+[fr[-1]+2]            # possible slice firsts; the last entry is the end
P=np.array([pre[idx[f]] if f in idx else pre[-1] for f in cand])
n=len(cand); K=len(W)
WC=np.array([0.0 if q==0 or not WARM else sum(c(f) for f in range(cand[q]-WARM,cand[q],2)) for q in range(n)])
dp=np.full(n,np.inf); dp[0]=0; back=[]
for k,(name,w) in enumerate(W):
    nd=np.full(n,np.inf); bk=np.zeros(n,int)
    for j in range(1,n):
        v=np.maximum(dp[:j],(P[j]-P[:j]+WC[:j])/w); i=int(np.argmin(v)); nd[j]=v[i]; bk[j]=i
    dp=nd; back.append(bk)
j=n-1; cuts=[]
for k in range(K-1,-1,-1):
    j=back[k][j]; cuts.append(cand[j])
cuts=cuts[::-1]
print(f'boss {BF}-{BL}, even frames {fr[0]}-{fr[-1]}, {len(fr)} pictures, {round(pre[-1]/60)} min on one machine; longest full slice {round(dp[n-1]/60)} min (own part)')
for k,(nm,w) in enumerate(W):
    first=cuts[k]; last=(cuts[k+1]-2) if k+1<len(cuts) else fr[-1]
    thr=min(last+2*ON,fr[-1]) if k+1<len(cuts) else last
    t=sum(c(f) for f in range(first-(WARM if k>0 else 0),thr+1,2))
    print(f'{nm}: FIRST {first} LAST {last} THROUGH {thr} | {(last-first)//2+1} own pictures + {(thr-last)//2} on | ESTIMATE {round(t/60)} min | disk about {round(((thr-first)//2+1)*1.3)} MB' + (f' | warm-up from {first-WARM} ({WARM//2} pictures, not kept); could take 120: {"yes" if ing(first-120) else "NO"}' if WARM and k>0 else ''))
