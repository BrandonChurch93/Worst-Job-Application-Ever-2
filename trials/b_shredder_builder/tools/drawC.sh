#!/bin/bash
cd /home/user/workspace/wjae
r(){ node tools/seq.mjs --first $1 --last $2 --step $3 --tier draft --format $4 --by shredder --force 2>&1 | grep -E "rror|fail"; }
r 2566 2602 4 hd
r 2700 2700 1 hd
r 2740 2740 1 hd
r 2762 2826 4 hd
r 2828 2858 2 hd
r 2864 2942 6 hd
r 2950 2950 1 hd
r 2244 2344 10 hd
r 2400 2490 10 hd
echo DONE; date -u
