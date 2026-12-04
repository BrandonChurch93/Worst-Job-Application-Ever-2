#!/bin/bash
# scratch: bash out/t6/tune.sh <dir> <target out frames, a whole number> '<plan overrides without pipeAbove>' : finds pipeAbove so that out falls on the frame exactly
d=$1; target=$2; base=$3
lo=0.02; hi=1.65
for i in $(seq 1 22); do
  mid=$(python3 -I -c "print(($lo+$hi)/2)")
  bash out/t6/pipe.sh $d "${base%\}},\"pipeAbove\":$mid}" > /dev/null
  got=$(rg -o "out at frames [0-9.]+" $d/gen.log | awk '{print $4}')
  [ -z "$got" ] && { echo "no run at $mid: $(tail -2 $d/gen.log | cut -c1-200)"; hi=$mid; continue; }
  if python3 -I -c "import sys; sys.exit(0 if $got > $target else 1)"; then hi=$mid; else lo=$mid; fi
done
echo "pipeAbove $mid out at frames $got"
