# usage: hideord.sh TREE 6,7 : hides the meshes directly under arena-lava whose userData.order is one of the numbers; "fire" hides arena-fire-lying (one line marked TESTLINE)
cd "$1" || exit 1
sed -i '/TESTLINE/d' src/arena/index.ts
n=$(grep -n "lava.pose(light" src/arena/index.ts | head -1 | cut -d: -f1)
[ -n "$n" ] || { echo "no lava.pose line" >> /tmp/tree.state; exit 1; }
sed -i "${n}a\\      { const ords = '$2'.split(','); let top: THREE.Object3D = root; while (top.parent) top = top.parent; top.traverse((o) => { if (o.name === 'arena-lava') for (const c of o.children) { if (ords.includes(String(c.userData.order)) || (ords.includes('fire') \&\& c.name === 'arena-fire-lying')) c.traverse((q) => q.layers.set(31)) } }) } // TESTLINE" src/arena/index.ts
echo "$(date -u +%H:%M:%SZ) $1 HIDEORD $2: TESTLINE $(grep -c TESTLINE src/arena/index.ts)" >> /tmp/tree.state
