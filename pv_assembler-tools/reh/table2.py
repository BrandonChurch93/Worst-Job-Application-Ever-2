import sys
# sections: first played frame, last, s a picture (boss helper, MEASURED 17:38Z on its scratch tree on 7b4c3150)
sec=[(7080,7761,2.3),(7762,7936,3.0),(7937,8334,10.9),(8335,8434,13.8),(8435,8800,8.0),(8801,8864,13.0),(8865,9235,22.2),(9236,12950,18.4),(12951,13121,19.9),(13122,13353,26.0),(13354,13653,84.2),(13654,13720,60.5)]
def c(f):
    for a,b,s in sec:
        if a<=f<=b: return s
FIRST,LAST=7080,13720
fr=list(range(FIRST,LAST+1,2))
tot=sum(c(f) for f in fr)
def table(who,thrn):
    unit=tot/sum(w for _,w in who); i=0; acc=0; target=0; rows=[]
    for k,(n,w) in enumerate(who):
        target+=w*unit; first=fr[i]; t=0
        while i<len(fr) and (acc+c(fr[i])/2<=target or k==len(who)-1):
            acc+=c(fr[i]); t+=c(fr[i]); i+=1
        last=fr[i-1]; thr=min(last+2*thrn, fr[-1]) if k<len(who)-1 else last
        tt=sum(c(f) for f in range(last+2,thr+1,2))
        rows.append((n,first,last,thr,(last-first)//2+1,round(t/60),round((t+tt)/60)))
    return unit,rows
print('pictures',len(fr),'total min',round(tot/60),'hours',round(tot/3600,1))
for name,who,thrn in [('REHEARSAL nine, halves',[('wiring',.5),('pinball',.5),('effects',.5),('email',1),('shredder',1),('camera',1),('acting',1),('arena',1),('boss',1)],10),
                 ('nine equal',[(str(i),1) for i in range(9)],10),('ten equal',[(str(i),1) for i in range(10)],10),('eleven equal',[(str(i),1) for i in range(11)],10)]:
    u,rows=table(who,thrn); print(name,'unit min',round(u/60))
    for r in rows: print('  ',r)
