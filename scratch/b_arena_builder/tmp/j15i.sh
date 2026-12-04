cd /tmp/c8s-j15
draw() { # frame, tag, names
  F=$1; TAG=$2; NAMES=$3
  if [ -n "$NAMES" ]; then sed -i "175a\\      { const names = '$NAMES'.split(','); let top: THREE.Object3D = root; while (top.parent) top = top.parent; top.traverse((o) => { if (names.includes(o.name)) o.traverse((q) => q.layers.set(31)) }) } // TESTLINE" src/arena/index.ts; fi
  npm run -s seq -- --first $F --last $F --tier draft --format hd --force >> /tmp/j15.log 2>&1
  mv out/work/seq/frame-0*${F}-hd-draft.png /tmp/s197-$F$TAG.png 2>> /tmp/j15.log
  sed -i '/TESTLINE/d' src/arena/index.ts
}
for f in src/arena/lava/index.ts src/arena/lava/fire.ts src/arena/lava/bar.ts src/arena/lava/under.ts src/arena/ground.ts; do cp /tmp/snap20/$f $f; done
draw 9599 -Li
draw 9596 -Li
draw 9590 -Li
draw 9574 -Li
draw 9593 -Li
draw 9560 -Li
touch /tmp/j15i.done
