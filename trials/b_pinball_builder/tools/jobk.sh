cd /home/user/workspace/wjae
git diff --quiet || { echo "TREE NOT CLEAN"; exit 8; }
python3 /tmp/relens.py || exit 7
npx tsc --noEmit -p . || { echo "TSC FAILED A"; exit 9; }
grep -o "lag: .*" src/pages/step3/storm.ts | head -1
node /tmp/ctr2.mjs /tmp/ctr-a.json | grep CTR
rm -rf /tmp/ka /tmp/kb /tmp/kl0
node pipeline/change002/pinball-frames.mjs --at 22.9501,23.1668 --format hd --tier final --name k --tiles /tmp/ka | tail -1; echo "A render exit ${PIPESTATUS[0]}"
cp src/pages/step3/storm.ts /tmp/storm.ts.A
sed -i 's|pan: 0.8, truck: 0.8, lead: 1, front: 5.8, tilt: 0, mid: 5.7, dolly: 0.8,|pan: 0.1, truck: 0.1, lead: 1, front: 5.8, tilt: 0, mid: 5.7, dolly: 0,|' src/pages/step3/storm.ts
sed -i 's|  storm: { eye: \[0.4, 9.4, 0.9\], at: \[-0.2, 5.8, -0.95\] },|  storm: { eye: [0.05, 11.2, 1.0], at: [0.05, 5.9, -1.25] },|' src/pages/step3/views.ts
grep -c "dolly: 0," src/pages/step3/storm.ts; grep -c "eye: \[0.05, 11.2, 1.0\]" src/pages/step3/views.ts
npx tsc --noEmit -p . && { node /tmp/ctr2.mjs /tmp/ctr-b.json | grep CTR; node pipeline/change002/pinball-frames.mjs --at 22.9501,23.1668 --format hd --tier final --name k --tiles /tmp/kb | tail -1; echo "B render exit ${PIPESTATUS[0]}"; }
git checkout -q src/pages/step3/views.ts; cp /tmp/storm.ts.A src/pages/step3/storm.ts
cp src/table/burst.ts /tmp/burst.ts.A
sed -i 's|export const STAND = { reach: 3, glass: 0.2 }|export const STAND = { reach: 3, glass: 1 }|' src/table/burst.ts; grep -c "glass: 1 }" src/table/burst.ts
node pipeline/change002/pinball-frames.mjs --at 35.8501 --format hd --tier review --name g --tiles /tmp/kl0 | tail -1; echo "L0 render exit ${PIPESTATUS[0]}"
cp /tmp/burst.ts.A src/table/burst.ts
git status --short
