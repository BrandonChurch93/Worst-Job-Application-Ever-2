# d13: (1) a marked frame, never a picture: 10106 with the wash on the pieces off (heat-s), (2) the tree restored, (3) own 10250 and 10370 with the two upper patches of smaller lumps
W=/home/user/workspace/wja-scratch/c8/wreck-wt/src/arena/wounds/stuff.ts
H=/home/user/workspace/wja-scratch/c8/wreck/heat-s/src/arena/wounds/stuff.ts
cat /tmp/wreck-r2/stuff-dbg-nowash.ts > $H
bash /tmp/wreck-xh.sh dbg5 10106
cat $W > $H; echo "restored: $(md5sum < $H | cut -c1-32) worktree: $(md5sum < $W | cut -c1-32)"
bash /tmp/wreck-xh.sh g17 10250,10370
TZ=America/Boise date +"ended %I:%M %p MT"
echo "D13 DONE"
