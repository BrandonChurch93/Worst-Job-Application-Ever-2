cd /tmp/k1
T=g21 P=/tmp/k1/camera-FINAL-on-a4eee659.patch RS="/tmp/k1/camera-RIDER-b-B3-B4-for-the-fights-stamps.patch" FI=1 bash tgate5.sh > g21.log 2>&1
T=g22 P=/tmp/k1/camera-FINAL-on-a4eee659.patch RS="/tmp/k1/camera-RIDER-c-G8-the-death-SCRATCH.patch" FI= bash tgate5.sh > g22.log 2>&1
T=g23 P=/tmp/k1/camera-FINAL-on-a4eee659.patch RS="/tmp/k1/camera-RIDER-c-G8-the-death-SCRATCH.patch /tmp/k1/camera-RIDER-b-B3-B4-for-the-fights-stamps.patch" FI=1 bash tgate5.sh > g23.log 2>&1
echo GALL CHAIN DONE
