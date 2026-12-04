import sys
# mkpick.py <old> <new> <out> <hunks to keep, comma list>: old plus the named hunks of diff(old,new)
import subprocess
old,new,out,keep=sys.argv[1],sys.argv[2],sys.argv[3],[int(x) for x in sys.argv[4].split(',')]
d=subprocess.run(['diff','-u',old,new],capture_output=True,text=True).stdout.split('\n')
hunks=[];cur=None
for l in d[2:]:
    if l.startswith('@@'): cur=[];hunks.append(cur)
    elif cur is not None and l!='': cur.append(l)
t=open(old).read()
for i in keep:
    h=hunks[i-1]
    o='\n'.join(x[1:] for x in h if x[0] in ' -'); n='\n'.join(x[1:] for x in h if x[0] in ' +')
    assert t.count(o)==1,(i,t.count(o))
    t=t.replace(o,n)
open(out,'w').write(t)
print(len(hunks),'hunks; kept',keep)
