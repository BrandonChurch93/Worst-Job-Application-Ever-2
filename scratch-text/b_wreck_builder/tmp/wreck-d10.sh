# d10: (1) one marked frame of 10370 (the map), (2) g14: the coals, 10370, 10250, 10106, 10310. heat-s only; the scratch stuff file restored after.
T=/home/user/workspace/wja-scratch/c8/wreck/heat-s/src/arena/wounds/stuff.ts
cat /tmp/wreck-r2/stuff-heat-s-dbg.ts > $T
VITE_WJA_HEAT_DBG=1 bash /tmp/wreck-xh.sh dbg4 10370
cat /tmp/wreck-r2/stuff-heat-s-before-dbg.ts > $T; echo "stuff restored $(md5sum $T | cut -c1-32)"
bash /tmp/wreck-xh.sh g14 10370,10250,10106,10310
TZ=America/Boise date +"ended %I:%M %p MT"
echo "D10 DONE"
