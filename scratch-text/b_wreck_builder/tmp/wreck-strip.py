# strips the SCRATCH-DBG switches (HEAT_OFF, W_ON, __woundOff) from the worktree's stuff.ts and index.ts: the committed form
import re
p='src/arena/wounds/stuff.ts'; L=open(p).read().split('\n'); out=[]; i=0
while i<len(L):
    l=L[i]
    if l.startswith('// SCRATCH-DBG: the pair'):
        assert L[i+3].startswith('export const HEAT_OFF') and L[i+4].startswith('const W_ON'); i+=5; continue
    if 'SCRATCH-DBG (HEAT_OFF)' in l:
        m=re.match(r"^(\s*return )\$\{HEAT_OFF \? '(\w+)' : `(.*)`\}; // SCRATCH-DBG \(HEAT_OFF\)$",l); assert m,l
        out.append(m.group(1)+m.group(3)+';'); i+=1; continue
    if re.match(r"^\s*\w+ \*= \$\{W_ON\}; // SCRATCH-DBG$",l): i+=1; continue
    l2=re.sub(r"\$\{HEAT_OFF \? '[^']*' : '([^']*)'\}",r"\1",l); l2=l2.replace(' * ${W_ON}','')
    out.append(l2); i+=1
s='\n'.join(out); assert 'SCRATCH-DBG' not in s and 'HEAT_OFF' not in s and not re.search(r'\bW_ON\b',s)
open(p,'w').write(s)
p='src/arena/wounds/index.ts'; L=open(p).read().split('\n'); out=[]
for l in L:
    if 'SCRATCH-DBG (was: pose,)' in l: out.append('    pose,'); continue
    if 'SCRATCH-DBG' in l: continue
    out.append(l)
s='\n'.join(out); assert 'SCRATCH-DBG' not in s and 'dbgPose' not in s and 'dbgHid' not in s
open(p,'w').write(s); print('stripped')
