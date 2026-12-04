cd /tmp/c8s-j13
draw() { # frame, tag, names
  F=$1; TAG=$2; NAMES=$3
  if [ -n "$NAMES" ]; then sed -i "175a\\      { const names = '$NAMES'.split(','); let top: THREE.Object3D = root; while (top.parent) top = top.parent; top.traverse((o) => { if (names.includes(o.name)) o.traverse((q) => q.layers.set(31)) }) } // TESTLINE" src/arena/index.ts; fi
  npm run -s seq -- --first $F --last $F --tier draft --format hd --force >> /tmp/j13.log 2>&1
  mv out/work/seq/frame-0*${F}-hd-draft.png /tmp/s197-$F$TAG.png 2>> /tmp/j13.log
  sed -i '/TESTLINE/d' src/arena/index.ts
}
N=$(grep -n "const slot = drops ? lit : g.id" src/arena/lava/fire.ts | cut -d: -f1)
sed -i "${N}a\\          if (!g.near \&\& !g.line) continue // TESTLINE" src/arena/lava/fire.ts
sed -i "s/rim ? (g.near ? 0.2 : g.great ? 1/rim ? (g.near ? 0.0 : g.great ? 1/" src/arena/lava/fire.ts
draw 9560 -Je
sed -i '/TESTLINE/d' src/arena/lava/fire.ts
sed -i "s/rim ? (g.near ? 0.0 : g.great ? 1/rim ? (g.near ? 0.2 : g.great ? 1/" src/arena/lava/fire.ts
touch /tmp/j13v.done
