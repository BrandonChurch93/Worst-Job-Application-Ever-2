# d22: state C2 (cores rounded, graded, unlike, in clusters) into heat-s: own 10106, 10230, 10370 (g23)
H=/home/user/workspace/wja-scratch/c8/wreck/heat-s/src/arena/wounds/stuff.ts
cat /tmp/wreck-r2/stuff-stateC2.ts > $H; echo "heat-s now: $(md5sum < $H | cut -c1-32)"
bash /tmp/wreck-xh.sh g23 10106,10230,10370
TZ=America/Boise date +"ended %I:%M %p MT"
echo "D22 DONE"
