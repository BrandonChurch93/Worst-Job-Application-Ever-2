# d25: a MARKED draw of state C3 on own 10230 (vein light blue, cores green, coals magenta, seams orange) to tell which light makes the arms and the long stroke; then state C3 back into heat-s
H=/home/user/workspace/wja-scratch/c8/wreck/heat-s/src/arena/wounds/stuff.ts
echo "started $(TZ=America/Boise date +"%I:%M %p MT")"
cat /tmp/wreck-r2/stuff-dbgC3.ts > $H; echo "heat-s now: $(md5sum < $H | cut -c1-32)"
bash /tmp/wreck-xh.sh dbg8 10230
cat /tmp/wreck-r2/stuff-stateC3.ts > $H; echo "heat-s back: $(md5sum < $H | cut -c1-32)"
echo "ended $(TZ=America/Boise date +"%I:%M %p MT")"
echo "D25 DONE"
