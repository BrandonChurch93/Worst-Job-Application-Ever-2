import re,sys
s=open('out/plan.ts').read()
n=0
def take(m):
    global n; n+=1; return m.group(1)
s2=re.sub(r'<<<<<<< out/plan\.ts\n(.*?)=======\n.*?>>>>>>> theirs/plan\.ts\n',take,s,flags=re.S)
assert n==5,n
assert '<<<<<<<' not in s2 and '>>>>>>>' not in s2
open('out/plan.resolved.ts','w').write(s2)
print('conflicts taken mine',n,'lines',s2.count('\n'))
