cd /tmp/smk || exit 1
grep -q TESTLINE src/arena/index.ts && exit 1
sed -n 175p src/arena/index.ts | grep -q "lava.pose(light" || { echo "line 175 is not lava.pose" >> /tmp/smk.state; exit 1; }
sed -n 399p src/arena/afterblast.ts | grep -q "low.name = 'arena-after-smoke'" || { echo "line 399 is not low.name" >> /tmp/smk.state; exit 1; }
sed -i "399s/arena-after-smoke/arena-after-low/" src/arena/afterblast.ts
sed -i "175a\\      { const names = 'arena-after-low'.split(','); let top: THREE.Object3D = root; while (top.parent) top = top.parent; top.traverse((o) => { if (names.includes(o.name)) o.traverse((q) => q.layers.set(31)) }) } // TESTLINE" src/arena/index.ts
echo "$(date -u +%H:%M:%SZ) smk LOW HIDE on: TESTLINE $(grep -c TESTLINE src/arena/index.ts)" >> /tmp/smk.state
