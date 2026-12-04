# d21: for the critic's figures on own 10230: OFF (heat-off) and the join cb4be3a6 (clean copy), one frame each.
bash /tmp/wreck-xo.sh o4 10230
S=/home/user/workspace/wja-scratch/c8/wreck/s47
a=$(df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9); echo "free before: $a MB"; if [ "$a" -lt 850 ]; then echo "under 850: not drawn"; echo "D21 DONE"; exit 3; fi
cd /home/user/workspace/wja-scratch/c8/wreck/clean-cb4
WT=$PWD node /home/user/workspace/wja-scratch/c8/wreck/frames2.mjs --out $S/b18 --frames 10230 --format preview --tier draft
echo "RENDER EXIT $?"
TZ=America/Boise date +"ended %I:%M %p MT"
echo "D21 DONE"
