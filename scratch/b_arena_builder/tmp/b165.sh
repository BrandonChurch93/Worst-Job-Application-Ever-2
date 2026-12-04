cd /tmp/c8s-ring
: > /tmp/b165.log
F=9135
sed -i "175a\\      { let top: THREE.Object3D = root; while (top.parent) top = top.parent; top.traverse((o) => { if (o.name === 'arena-fire-standing') o.traverse((q) => q.layers.set(31)) }) } // TESTLINE" src/arena/index.ts
npm run -s seq -- --first $F --last $F --tier draft --format hd --force >> /tmp/b165.log 2>&1
mv out/work/seq/frame-0*${F}-hd-draft.png /tmp/s165-$F-nofire.png 2>> /tmp/b165.log
sed -i '/TESTLINE/d' src/arena/index.ts
echo ALLDONE >> /tmp/b165.log
