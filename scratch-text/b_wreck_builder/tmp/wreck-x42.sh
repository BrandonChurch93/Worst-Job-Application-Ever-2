# x42: proof pair for the heat: the worktree with its own old smoke drawn again (as on the join) and the slow fade; 10250 only. The switch is set back after the draw.
S=/home/user/workspace/wja-scratch/c8/wreck/s47
W8=/home/user/workspace/wja-scratch/c8/wreck-wt
cd $W8
sed -i 's/^export const SMOKE_DRAWN = false$/export const SMOKE_DRAWN = true/' src/arena/wounds/smoke.ts
grep -n "^export const SMOKE_DRAWN" src/arena/wounds/smoke.ts
WT=$PWD node /home/user/workspace/wja-scratch/c8/wreck/frames2.mjs --out $S/h8s --frames 10250 --format preview --tier draft
rc=$?; echo "RENDER EXIT $rc"
sed -i 's/^export const SMOKE_DRAWN = true$/export const SMOKE_DRAWN = false/' src/arena/wounds/smoke.ts
grep -n "^export const SMOKE_DRAWN" src/arena/wounds/smoke.ts
rm -rf $W8/dist
echo "EXIT $rc"
