# d16: a marked frame, never a picture: 10106 with the ground glow painted green and the vein light blue (heat-s); the tree restored after it
W=/home/user/workspace/wja-scratch/c8/wreck-wt/src/arena/wounds/stuff.ts
H=/home/user/workspace/wja-scratch/c8/wreck/heat-s/src/arena/wounds/stuff.ts
cat /tmp/wreck-r2/stuff-dbg-colours.ts > $H
bash /tmp/wreck-xh.sh dbg7 10106
cat $W > $H; echo "restored: $(md5sum < $H | cut -c1-32) worktree: $(md5sum < $W | cut -c1-32)"
TZ=America/Boise date +"ended %I:%M %p MT"
echo "D16 DONE"
