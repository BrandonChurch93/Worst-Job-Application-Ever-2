#!/bin/bash
# scratch: tools/zz-pin_take_5/t12/find-wt.sh <name of the rows file> ; as find.sh, but in a second checkout of the builder's head (out/t12/wt, made
# beforehand with git worktree and the film's node_modules linked in), so that the film's own tree stays free; the grid is read from the word FIND
cd /home/user/workspace/film
d=out/t12; w=/home/user/workspace/film/$d/wt
cp tools/zz-pin_take_5/t12/find.mjs $d/find.mjs || exit 1
FINDROOT=$w python3 -I tools/zz-pin_take_5/t12/patch2.py || exit 1
cd $w && FINDROOT=$w FINDOUT=/home/user/workspace/film/$d/$1.json node pipeline/change002/zz-take2.mjs round pipe > /home/user/workspace/film/$d/$1.log 2> /home/user/workspace/film/$d/$1.err
grep -A70 "^FIND" /home/user/workspace/film/$d/$1.log | grep -v "round one:" | cut -c1-400 | head -60
