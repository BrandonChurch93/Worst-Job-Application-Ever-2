#!/bin/bash
# scratch: out/t9/give.sh <head> <guess> : finds the third plan's pipeGiveMore for which the take's end lies a hundredth of a frame before an even film frame
cd /home/user/workspace/film
h=$1; g0=$2
f() { python3 -I - "$1" <<'P'
import re,sys
p='/home/user/workspace/film/out/t9/lay/take-plan-span5-backhand.json'
s=open(p).read()
s2,n=re.subn(r'("pipeGiveMore": \{"v": )[-0-9.e]+', lambda m: m.group(1)+sys.argv[1], s)
assert n==1
open(p,'w').write(s2)
P
FAST=1 out/t9/run.sh $h give none > out/t9/give.log 2>&1
python3 -I - <<'P'
import json,re
t=json.load(open('/home/user/workspace/film/out/t9/give/take.json'))
o=float(re.search(r'out [0-9]* at frames ([0-9.]+)', open('/home/user/workspace/film/out/t9/give/gen.log').read()).group(1))
c=t['clock'][-1]
print(round(c['n']+(o/60-c['t'])*60,4))
P
}
o0=$(f $g0); echo "pipeGiveMore $g0 end at film frame $o0"
tgt=${3:-$(python3 -I -c "import math; o=$o0; n=2*round((o+0.01)/2); print(n-0.01)")}
echo "target $tgt"
g1=$(python3 -I -c "print(round($g0+($tgt-$o0)/0.9,6))"); o1=$(f $g1); echo "pipeGiveMore $g1 end at film frame $o1"
for i in 1 2 3 4 5 6; do
  python3 -I -c "import sys; sys.exit(0 if abs($o1-$tgt)<0.0006 else 1)" && break
  g2=$(python3 -I -c "print(round($g1+($tgt-$o1)*($g1-$g0)/($o1-$o0),6))")
  g0=$g1; o0=$o1; g1=$g2; o1=$(f $g1); echo "pipeGiveMore $g1 end at film frame $o1"
done
