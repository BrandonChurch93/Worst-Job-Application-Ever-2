import sys,re
p='src/boss/film/shots.ts'; s=open(p).read()
m=re.findall(r"^  H4: \[.*\],$",s,flags=re.M); assert len(m)==1
s=s.replace(m[0],"  H4: [%s],"%sys.argv[1]); open(p,'w').write(s)
