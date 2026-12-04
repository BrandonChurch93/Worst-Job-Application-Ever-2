# d19: after the strip's last chunk (d18): OFF on the strip's rise frames (o3), then state B (the upper patch out, the vein's side light torn) on 10106, 10250, 10370 (g21)
until grep -q "D18 DONE" /tmp/wreck-d18.log; do sleep 5; done
bash /tmp/wreck-xo.sh o3 10270,10280,10300
TZ=America/Boise date +"o3 ended %I:%M %p MT"
H=/home/user/workspace/wja-scratch/c8/wreck/heat-s/src/arena/wounds/stuff.ts
cat /tmp/wreck-r2/stuff-stateB.ts > $H; echo "heat-s now: $(md5sum < $H | cut -c1-32)"
bash /tmp/wreck-xh.sh g21 10106,10250,10370
TZ=America/Boise date +"ended %I:%M %p MT"
echo "D19 DONE"
