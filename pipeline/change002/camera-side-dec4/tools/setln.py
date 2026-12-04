import sys,re
src,dst=sys.argv[1],sys.argv[2]; s=open(src).read()
for kv in sys.argv[3:]:
    k,v=kv.split('=',1)
    m=re.findall(r"^  %s: .*$"%k,s,flags=re.M); assert len(m)==1,(k,m)
    s=s.replace(m[0],"  %s: %s,"%(k,v))
open(dst,'w').write(s)
