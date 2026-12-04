cd /home/user/workspace/wja
echo "START $(date -u +%H:%M:%SZ) $(git rev-parse --short=8 HEAD) $(git branch --show-current) dirty $(git status --short | grep -v '^??' | wc -l)"
rm -rf /tmp/k1/sd47*; mkdir -p /tmp/k1/sd470
while read tag f ax ay az el tall; do
git checkout HEAD -- src; python3 /tmp/k1/place9l.py 195 495 -50 "row('beaten', CUE.HOLD, CUE.TURN, { on: 'arrow', at: [$ax, $ay], lift: 18, az: $az, el: $el, tall: $tall, fov: 24, drop: 0.06, open: 0.6 })" > /dev/null && python3 /tmp/k1/close9.py 80; echo "C52 EDIT $tag EXIT $?"
mkdir -p /tmp/k1/sd470/$tag
node pipeline/change002/zz-cuts.mjs --format preview --frames $f --out /tmp/k1/sd470/$tag --tier draft > /tmp/k1/c52-$tag.log 2>&1; echo "C52 PREVIEW $tag EXIT $?"
done <<'L'
S1 8516 188 512 -180 30 88
S2 8516 188 512 -176 32 90
M2 8600 182 511 -173 36 84
M3 8600 182 511 -173 46 84
M4 8600 182 511 -160 36 84
E1 8682 172 506 -180 18 66
L
git checkout HEAD -- src; echo "C52 RESTORE EXIT $? dirty $(git status --short | grep -v '^??' | wc -l)"
echo "END $(date -u +%H:%M:%SZ) free $(df --output=avail -m / | tail -1)"
echo C52 CHAIN DONE
