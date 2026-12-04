# the wreck helper: ONE debug frame (the three east beds as flat marks: red = the place, green = its gates, blue = scorch there), 10370; then the file as it was, so no later draw carries the marks
T=/home/user/workspace/wja-scratch/c8/wreck/heat-s/src/arena/wounds/stuff.ts
cat /tmp/wreck-r2/stuff-heat-s-dbg.ts > $T
VITE_WJA_HEAT_DBG=1 bash /tmp/wreck-xh.sh dbg4 10370
cat /tmp/wreck-r2/stuff-heat-s-before-dbg.ts > $T; md5sum $T | cut -c1-40
echo "ALL DONE $(TZ=America/Boise date +'%I:%M %p MT')"
