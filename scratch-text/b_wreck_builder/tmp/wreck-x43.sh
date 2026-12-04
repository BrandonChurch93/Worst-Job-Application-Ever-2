# x43: clean pair for the heat: the worktree as it stands but the slow fade switched off (near pushed out of the page), 10250 only. Set back after the draw.
S=/home/user/workspace/wja-scratch/c8/wreck/s47
W8=/home/user/workspace/wja-scratch/c8/wreck-wt
cd $W8
cp src/arena/wounds/stuff.ts /home/user/workspace/wja-scratch/c8/wreck/tmp/hx/stuff-before-x43.ts
sed -i 's/slow: { knee: 0.967, fall: 0.0853, near: \[70, 130\] }/slow: { knee: 0.967, fall: 0.0853, near: [1000000, 2000000] }/' src/arena/wounds/stuff.ts
grep -o "slow: {[^}]*}" src/arena/wounds/stuff.ts
WT=$PWD node /home/user/workspace/wja-scratch/c8/wreck/frames2.mjs --out $S/h8w --frames 10250 --format preview --tier draft
rc=$?; echo "RENDER EXIT $rc"
sed -i 's/slow: { knee: 0.967, fall: 0.0853, near: \[1000000, 2000000\] }/slow: { knee: 0.967, fall: 0.0853, near: [70, 130] }/' src/arena/wounds/stuff.ts
grep -o "slow: {[^}]*}" src/arena/wounds/stuff.ts
cmp src/arena/wounds/stuff.ts /home/user/workspace/wja-scratch/c8/wreck/tmp/hx/stuff-before-x43.ts && echo "stuff.ts as before"
rm -rf $W8/dist
echo "EXIT $rc"
