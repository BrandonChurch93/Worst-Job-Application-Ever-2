# d26: state C4 (C3 less: forks dark, halo a lip, net in unlike pieces, veins in short strokes and narrower, lumps of three sizes, two places out) into heat-s: own 10106, 10230, 10370 (g25)
H=/home/user/workspace/wja-scratch/c8/wreck/heat-s/src/arena/wounds/stuff.ts
cat /tmp/wreck-r2/stuff-stateC4.ts > $H; echo "heat-s now: $(md5sum < $H | cut -c1-32)"
bash /tmp/wreck-xh.sh g25 10106,10230,10370
TZ=America/Boise date +"ended %I:%M %p MT"
echo "D26 DONE"
