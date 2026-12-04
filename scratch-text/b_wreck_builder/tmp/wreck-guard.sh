# The live guard on the floor tree (heat-s): eight live pictures and three stills, then the live ones against ee2da368's in /tmp/same/ee-live.
B=/home/user/workspace/wja-scratch/c8/wreck/heat-s
a=$(df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9); echo "free before: $a MB"; if [ "$a" -lt 850 ]; then echo "under 850: not drawn"; echo "EXIT 3"; exit 3; fi
cd $B
node pipeline/change002/c8-boss-same.mjs --only draw --out /tmp/same/wreck-floor87; rc=$?; echo "DRAW EXIT $rc"
mkdir -p /tmp/same/floor87-live; cp /tmp/same/wreck-floor87/live-*.png /tmp/same/floor87-live/
node pipeline/change002/c8-boss-same.mjs --only cmp --out /tmp/same/floor87-live --against /tmp/same/ee-live; g=$?; echo "GUARD EXIT $g"
echo "EXIT $rc"
