# d15: a marked frame, never a picture: 10106 with the lit ground held under the lens's cap everywhere (heat-s); the tree restored after it
W=/home/user/workspace/wja-scratch/c8/wreck-wt/src/arena/wounds/stuff.ts
H=/home/user/workspace/wja-scratch/c8/wreck/heat-s/src/arena/wounds/stuff.ts
cat /tmp/wreck-r2/stuff-dbg-capall.ts > $H
bash /tmp/wreck-xh.sh dbg6 10106
cat $W > $H; echo "restored: $(md5sum < $H | cut -c1-32) worktree: $(md5sum < $W | cut -c1-32)"
TZ=America/Boise date +"ended %I:%M %p MT"
echo "D15 DONE"
