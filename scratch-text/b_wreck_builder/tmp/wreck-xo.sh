# xt: one trial draw of the joint tree (heat-s: wiring tip f292120d + arena smoke try 54 + wreck wounds, both switches off): args: out-folder frames
S=/home/user/workspace/wja-scratch/c8/wreck/s47
B=/home/user/workspace/wja-scratch/c8/wreck/heat-off
a=$(df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9); echo "free before: $a MB"; if [ "$a" -lt 850 ]; then echo "under 850: not drawn"; echo "EXIT 3"; exit 3; fi
cd $B
WT=$PWD node /home/user/workspace/wja-scratch/c8/wreck/frames2.mjs --out $S/$1 --frames $2 --format preview --tier draft
rc=$?; echo "RENDER EXIT $rc"
echo "EXIT $rc"
