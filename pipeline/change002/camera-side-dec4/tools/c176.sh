cd /tmp/k1/wwarn
echo "START $(date -u +%H:%M:%SZ) WWARN $(git rev-parse --short=8 HEAD) dirty [$(git status --short | tr '\n' ' ')] free $(df -BM --output=avail,target /home/user/workspace | tail -1)"
npx rolldown -c /tmp/k1/zz-roll8.config.mjs > /tmp/k1/c176-roll-base.log 2>&1; echo "C176 ROLL BASE EXIT $?"
node /tmp/k1/zz-lensall-w.mjs > /tmp/k1/lensall-w-base.txt 2>&1; echo "C176 LENS BASE EXIT $?"
npx vitest run tests/k-*.test.ts > /tmp/k1/c176-base.log 2>&1; echo "C176 BASE TEST EXIT $? $(date -u)"
rm -rf /tmp/k1/sd1041 /tmp/k1/sd1042
cp /tmp/k1/zz-rev.mjs pipeline/change002/
node pipeline/change002/zz-rev.mjs --frames 8064,8075,8082,8088,8104,8300 --tier draft --out /tmp/k1/sd1041 > /tmp/k1/c176-draw-base.log 2>&1; echo "C176 BASE DRAW EXIT $? $(date -u)"
rm -f pipeline/change002/zz-rev.mjs
python3 - <<'P'
p='src/boss/film/shots.ts'; s=open(p).read()
old="  row('warning', 8076, CUE.SWEEP, null),"
new="  row('warning', 8076, CUE.SWEEP, { on: 'boss', lift: 60, az: -100, el: 13, tall: 540, fov: 52 }),"
assert s.count(old)==1; open(p,'w').write(s.replace(old,new))
P
echo "C176 EDIT EXIT $? dirty [$(git status --short | tr '\n' ' ')]"
npx tsc --noEmit -p . > /tmp/k1/c176-tsc.log 2>&1; echo "C176 TSC CHANGE EXIT $?"
npx rolldown -c /tmp/k1/zz-roll8.config.mjs > /tmp/k1/c176-roll-change.log 2>&1; echo "C176 ROLL CHANGE EXIT $?"
node /tmp/k1/zz-lensall-w.mjs > /tmp/k1/lensall-w-change.txt 2>&1; echo "C176 LENS CHANGE EXIT $?"
npx vitest run tests/k-*.test.ts > /tmp/k1/c176-change.log 2>&1; echo "C176 CHANGE TEST EXIT $? $(date -u)"
echo "END $(date -u +%H:%M:%SZ) dirty [$(git status --short | tr '\n' ' ')]"
echo C176 CHAIN DONE
