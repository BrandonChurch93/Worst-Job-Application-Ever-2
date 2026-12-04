import re
p='src/film-order.json'; s=open(p).read(); n=0
for key in ('fightLong','verifyRest','powerUp'):
    m=re.search(r'"%s": \{\s*"on": false'%key,s); assert m, key
    s=s[:m.start()]+m.group(0).replace('false','true')+s[m.end():]; n+=1
open(p,'w').write(s); print('lengths on',n)
