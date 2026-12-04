#!/bin/bash
J=/home/user/workspace/wja-scratch/c8/fight-join2; P=/home/user/workspace/wja-scratch/c8/fight/out/patches/0001-Fight-he-answers-the-four-stamps-four-unlike-ways-an.patch; L=/tmp/fx/pair2.log
st() { date -u +%Y-%m-%dT%H:%M:%SZ; }
cd $J; M0=$(md5sum src/boss/fight/choreo.ts | cut -c1-32); S0=$(git status --porcelain | md5sum | cut -c1-8)
echo "start $(st) choreo $M0 status $S0" > $L
bash /tmp/fxB/chain.sh draft 138; echo "on drawn $(st): $(tail -1 /tmp/fxB/t138.log)" >> $L
git apply -R --include=src/boss/fight/choreo.ts $P; echo "stamps OFF apply EXIT $? choreo $(md5sum src/boss/fight/choreo.ts | cut -c1-32) $(st)" >> $L
bash /tmp/fxB/chain.sh draft 139; echo "off drawn $(st): $(tail -1 /tmp/fxB/t139.log)" >> $L
git apply --include=src/boss/fight/choreo.ts $P; echo "stamps back apply EXIT $? $(st)" >> $L
M1=$(md5sum src/boss/fight/choreo.ts | cut -c1-32); S1=$(git status --porcelain | md5sum | cut -c1-8)
echo "end choreo $M1 (same: $([ $M0 = $M1 ] && echo YES || echo NO)) status $S1 (same: $([ $S0 = $S1 ] && echo YES || echo NO))" >> $L
echo "PAIR DONE $(st)" >> $L
