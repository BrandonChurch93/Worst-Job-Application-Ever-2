fire=[1433,1474,1546,1582,1621,1630,1676,1703,1730,1757,1734,1768,1804,1793,1848,1820]
land=[1451,1512,1570,1610,1646,1672,1734,1741,1758,1772,1772,1789,1836,1839,1853,1864]
load=[1415,1456,1528,1564,1603,1612,1658,1685,1712,1739,1750,1775,1786,1802,1830]
key=[1343,1362,1398,1444,1464,1520,1545,1604,1636,1751,1762,1768,1774,1787,1795,1801,1813,1827,1842,1855,1863,1872]
ev=[(f,'fire') for f in fire]+[(f,'land') for f in land]+[(f,'load') for f in load]+[(f,'key') for f in key]+[(1362,'rise'),(1672,'hit-cursor'),(1672,'sizzle')]
ev.sort()
print('events',len(ev),'fire',len(fire),'land',len(land),'load',len(load),'key',len(key))
print('SAME FRAME:')
from collections import defaultdict
d=defaultdict(list)
for f,k in ev: d[f].append(k)
for f in sorted(d):
    if len(d[f])>1: print(' ',f,d[f])
print('WITHIN 2 FRAMES (not same):')
for i in range(len(ev)):
    for j in range(i+1,len(ev)):
        g=ev[j][0]-ev[i][0]
        if 0<g<=2: print(' ',ev[i],ev[j])
for name,l in (('all',[f for f,_ in ev]),('fire',fire),('land',land),('key',key),('load',load)):
    best=(0,0)
    for s in range(1340,1880):
        n=sum(1 for f in l if s<=f<s+60)
        if n>best[0]: best=(n,s)
    print('densest second',name,best[0],'from frame',best[1])
gaps=sorted(b-a for a,b in zip(sorted(fire),sorted(fire)[1:]))
print('fire gaps smallest',gaps[:4]); 
gk=sorted(b-a for a,b in zip(key,key[1:])); print('key gaps smallest',gk[:6])
