cd /tmp/k1/w21
cp /tmp/k1/shots-onetree-trial10.ts src/boss/film/shots.ts
echo "START $(date -u +%H:%M:%SZ) W21 $(git rev-parse --short=8 HEAD) (the wiring's slam tree 730adf04 + camera rows trial 10 + scene hook) free $(df --output=avail -m / | tail -1)"
npx tsc --noEmit -p . > /tmp/k1/c113-tsc.log 2>&1; echo "C113 TSC EXIT $? $(date -u)"
rm -rf /tmp/k1/sd911; mkdir -p /tmp/k1/sd911
node pipeline/change002/zz-cuts.mjs --format preview --frames 8225,8226,8227,8228,8229,8231,8233,8235,8237,8239,8241,8242,8250,8251 --out /tmp/k1/sd911 --tier draft > /tmp/k1/c113-cuts.log 2>&1; echo "C113 CUTS EXIT $?"
cp /tmp/k1/shots-onetree-try8.ts src/boss/film/shots.ts; echo "C113 BACK ON TRY 8 EXIT $? $(sha256sum src/boss/film/shots.ts | cut -c1-12) $(sha256sum /tmp/k1/shots-onetree-try8.ts | cut -c1-12)"
echo "END $(date -u +%H:%M:%SZ) free $(df --output=avail -m / | tail -1)"
echo C113 CHAIN DONE
