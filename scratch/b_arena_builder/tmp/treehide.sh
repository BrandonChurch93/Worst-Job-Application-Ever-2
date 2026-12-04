# usage: treehide.sh TREE name,name : hides the named objects in TREE for a test draw (one line marked TESTLINE)
cd "$1" || exit 1
sed -i '/TESTLINE/d' src/arena/index.ts
n=$(grep -n "lava.pose(light" src/arena/index.ts | head -1 | cut -d: -f1)
[ -n "$n" ] || { echo "no lava.pose line" >> /tmp/tree.state; exit 1; }
sed -i "${n}a\\      { const names = '$2'.split(','); let top: THREE.Object3D = root; while (top.parent) top = top.parent; top.traverse((o) => { if (names.includes(o.name)) o.traverse((q) => q.layers.set(31)) }) } // TESTLINE" src/arena/index.ts
echo "$(date -u +%H:%M:%SZ) $1 HIDE $2: TESTLINE $(grep -c TESTLINE src/arena/index.ts)" >> /tmp/tree.state
