cd /tmp/sess
d() { python3 -W ignore diff.py "$1" "$2" | sed 's/(960, 540) //'; }
L=aAB/s3450n10
for f in 3950 4040 4075 5316 5317 5560 5700 5760; do echo "AFTER long vs fresh $f: $(d $L-f$f.png aAB/s${f}n1-f$f.png)"; done
echo "A: after fresh 3950 vs unmended long 3950: $(d aAB/s3950n1-f3950.png before/s300n39-f3950.png)"
echo "A: after fresh 4040 vs unmended fresh 4040: $(d aAB/s4040n1-f4040.png before/s4040n1-f4040.png)"
echo "A: after fresh 4075 vs unmended fresh 4075: $(d aAB/s4075n1-f4075.png before/s4075n1-f4075.png)"
echo "B: after fresh 5700 vs unmended fresh 5700: $(d aAB/s5700n1-f5700.png before/s5700n1-f5700.png)"
echo "B: after fresh 5760 vs unmended fresh 5760: $(d aAB/s5760n1-f5760.png bB/s5760n1-f5760.png)"
echo "B: after fresh 5560 vs unmended fresh 5560: $(d aAB/s5560n1-f5560.png before/s5560n1-f5560.png)"
echo "B: after fresh 5317 vs unmended fresh 5317: $(d aAB/s5317n1-f5317.png bB/s5317n1-f5317.png)"
echo "B: after fresh 5316 vs unmended fresh 5316: $(d aAB/s5316n1-f5316.png bB/s5316n1-f5316.png)"
echo "B: after long 5700 vs unmended long 5700: $(d $L-f5700.png before/s300n39-f5700.png)"
