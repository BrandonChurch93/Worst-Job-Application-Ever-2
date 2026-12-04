# d20: (1) the Builder's 10:32 PM point 5: own 9064 with my layer on and off, on the joint tree that holds the switch (both-s), stuff.ts at state B; (2) state C1 (side light torn whole, cores, seams in pieces, veins uneven) into heat-s: own 10106, 10230, 10370 (g22)
bash /tmp/wreck-xs.sh t9064 9064,9064@all
TZ=America/Boise date +"t9064 ended %I:%M %p MT"
H=/home/user/workspace/wja-scratch/c8/wreck/heat-s/src/arena/wounds/stuff.ts
cat /tmp/wreck-r2/stuff-stateC1.ts > $H; echo "heat-s now: $(md5sum < $H | cut -c1-32)"
bash /tmp/wreck-xh.sh g22 10106,10230,10370
TZ=America/Boise date +"ended %I:%M %p MT"
echo "D20 DONE"
