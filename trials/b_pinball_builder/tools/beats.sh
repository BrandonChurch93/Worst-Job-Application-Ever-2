#!/bin/bash
cd /home/user/workspace/wjae
node pipeline/change002/pinball-run.mjs --all > /tmp/run-new.txt 2>&1
node pipeline/change002/pinball-run.mjs --trace --from 0 --to 42 > /tmp/trace-new.txt 2>&1
python3 - <<'PY'
import math,re
rows=[]
for l in open('/tmp/trace-new.txt'):
    p=l.split()
    if len(p)>=10 and p[2]=='tier' and p[4]=='at' and p[7]=='going':
        rows.append((float(p[0]),p[1],int(p[3]),float(p[5]),float(p[6]),math.hypot(float(p[8]),float(p[9]))))
cur=None;start=None;out=[]
for r in rows:
    k=(r[1],r[2])
    if k!=cur:
        if cur: out.append(f"{start:.2f}-{r[0]:.2f} {cur[0]}{cur[1]}")
        cur=k;start=r[0]
print(' | '.join(out))
s=None
for i,r in enumerate(rows):
    slow=r[5]<6
    if slow and s is None: s=i
    if (not slow or i==len(rows)-1) and s is not None:
        if i-s>=20: print(f"STOP {rows[s][0]:.2f}-{r[0]:.2f} ({i-s} fr) {rows[s][1]} tier {rows[s][2]} mean {sum(x[5] for x in rows[s:i])/(i-s):.1f}")
        s=None
PY
grep -v "strike:\|loot" /tmp/run-new.txt | awk '$1>12' | tr '\n' ';' | cut -c1-1800; echo
tail -14 /tmp/run-new.txt | cut -c1-330
