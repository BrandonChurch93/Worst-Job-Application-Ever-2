# d27: state C4 second try (side light and soft glow in groups, strokes 5 to 12 px, the near vein broken from 34 px, the join flecks thinned outside the ring) into heat-s: own 10106, 10230, 10370 (g26)
H=/home/user/workspace/wja-scratch/c8/wreck/heat-s/src/arena/wounds/stuff.ts
cat /tmp/wreck-r2/stuff-stateC4.ts > $H; echo "heat-s now: $(md5sum < $H | cut -c1-32)"
bash /tmp/wreck-xh.sh g26 10106,10230,10370
TZ=America/Boise date +"ended %I:%M %p MT"
echo "D27 DONE"
