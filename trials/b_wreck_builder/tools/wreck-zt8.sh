# zz: one session of the boss helper's scratch draw tool on my scratch copy of the tip: args: out-folder list.json
T=/home/user/workspace/wja-scratch/c8/wreck/thu-bd8
a=$(df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9); echo "free before: $a MB"; if [ "$a" -lt 800 ]; then echo "under 800 (the lead, 5:08 PM MT): not drawn"; echo "EXIT 3"; exit 3; fi
cd $T; rm -rf dist out/work/build-info.json
ZZ_FORMAT=preview node pipeline/change002/zz-switch.mjs $1 $2
rc=$?; echo "RENDER EXIT $rc"; TZ=America/Boise date +"ended %I:%M %p MT"; echo "ZZ DONE"
