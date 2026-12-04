cd /tmp/c8s-ring
FILES="src/arena/lava/fire.ts src/arena/lava/bar.ts src/arena/lava/index.ts src/arena/lava/under.ts src/arena/ground.ts src/arena/props.ts src/arena/finish.ts"
draw() { # frame, tag, names
  F=$1; TAG=$2; NAMES=$3
  if [ -n "$NAMES" ]; then sed -i "175a\\      { const names = '$NAMES'.split(','); let top: THREE.Object3D = root; while (top.parent) top = top.parent; top.traverse((o) => { if (names.includes(o.name)) o.traverse((q) => q.layers.set(31)) }) } // TESTLINE" src/arena/index.ts; fi
  npm run -s seq -- --first $F --last $F --tier draft --format hd --force >> /tmp/b197.log 2>&1
  mv out/work/seq/frame-0*${F}-hd-draft.png /tmp/s197-$F$TAG.png 2>> /tmp/b197.log
  sed -i '/TESTLINE/d' src/arena/index.ts
}
for f in $FILES; do cp /tmp/clean1/$f $f; done
npx tsc --noEmit -p . > /tmp/b270-tsc.log 2>&1; echo "TSC EXIT $?" >> /tmp/b270-tsc.log
J=arena-lava-standing,arena-lava-held-lit,arena-fire-smoke-columns
for f in $FILES; do cp /tmp/clean1/$f $f; done
draw 9135 -cleanH $J
for f in $FILES; do cp /tmp/snap0/$f $f; done
draw 9135 -w0H $J
for f in $FILES; do cp /tmp/snap2/$f $f; done
draw 9135 -f1
draw 9135 -e1 arena-fire-standing,boss-look1-fx,fight-fx
draw 9135 -e2 arena-fire-standing,arena-fire-lying
draw 9135 -e3 arena-fire-standing,arena-lava-held-lit,arena-lava-answer,arena-lava-standing
touch /tmp/b271.done
