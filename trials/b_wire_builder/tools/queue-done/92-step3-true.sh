L=/tmp/r10/j18.log
avail=$(df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9); [ "$avail" -lt 850 ] && { echo "STOP disk $avail $(date -u)" >> $L; exit 9; }
cd /tmp/wjae-j13 && node /tmp/fl/live-same.mjs > /tmp/r10/step3b-cb.txt 2>&1; echo "EXIT step3b-cb(cb4be3a6) $? $(date -u)" >> $L
cd /tmp/int && [ "$(git -C /tmp/dr rev-parse 6ef8d7ec:src/pages/step3/index.ts)" = "$(git hash-object src/pages/step3/index.ts)" ]; echo "EXIT step3b-int-is-6ef8d7ec $? $(date -u)" >> $L
cd /tmp/int && node /tmp/fl/live-same.mjs > /tmp/r10/step3b-j24.txt 2>&1; echo "EXIT step3b-j24(6ef8d7ec) $? $(date -u)" >> $L
cd /tmp/int && git -C /tmp/dr show bf45bbfe:src/pages/step3/index.ts > src/pages/step3/index.ts.tmpx && mv src/pages/step3/index.ts.tmpx src/pages/step3/index.ts; echo "EXIT step3b-swap-to-bf45bbfe $? $(date -u)" >> $L
cd /tmp/int && node /tmp/fl/live-same.mjs > /tmp/r10/step3b-noline.txt 2>&1; echo "EXIT step3b-noline(bf45bbfe) $? $(date -u)" >> $L
cd /tmp/int && git -C /tmp/dr show 6ef8d7ec:src/pages/step3/index.ts > src/pages/step3/index.ts.tmpx && mv src/pages/step3/index.ts.tmpx src/pages/step3/index.ts; [ "$(git -C /tmp/dr rev-parse 6ef8d7ec:src/pages/step3/index.ts)" = "$(git hash-object src/pages/step3/index.ts)" ]; echo "EXIT step3b-restored-6ef8d7ec $? $(date -u)" >> $L
A=0.5,0.9,1.5,2.5,3.5,6
cd /tmp/wjae-j13 && node /tmp/fl/live-run.mjs --bot keen --seed 20261124 --step 3 --at $A --out /tmp/fl/s3live-cb > /tmp/r10/s3live-cb.txt 2>&1; echo "EXIT s3live-cb $? $(date -u)" >> $L
cd /tmp/wjae-j13 && node /tmp/fl/live-run.mjs --bot keen --seed 20261124 --step 3 --at $A --out /tmp/fl/s3live-cb2 > /tmp/r10/s3live-cb2.txt 2>&1; echo "EXIT s3live-cb2 $? $(date -u)" >> $L
cd /tmp/int && node /tmp/fl/live-run.mjs --bot keen --seed 20261124 --step 3 --at $A --out /tmp/fl/s3live-j24 > /tmp/r10/s3live-j24.txt 2>&1; echo "EXIT s3live-j24 $? $(date -u)" >> $L
python3 /tmp/fl/cmpdir.py /tmp/fl/s3live-cb /tmp/fl/s3live-cb2 > /tmp/r10/s3live-cb-twice.cmp 2>&1; echo "EXIT s3live-cb-twice-cmp $? $(date -u)" >> $L
python3 /tmp/fl/cmpdir.py /tmp/fl/s3live-cb /tmp/fl/s3live-j24 > /tmp/r10/s3live.cmp 2>&1; echo "EXIT s3live-cmp $? $(date -u)" >> $L
