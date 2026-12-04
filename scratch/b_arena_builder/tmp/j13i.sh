cd /tmp/c8s-j13
draw() { # frame, tag, names
  F=$1; TAG=$2; NAMES=$3
  if [ -n "$NAMES" ]; then sed -i "175a\\      { const names = '$NAMES'.split(','); let top: THREE.Object3D = root; while (top.parent) top = top.parent; top.traverse((o) => { if (names.includes(o.name)) o.traverse((q) => q.layers.set(31)) }) } // TESTLINE" src/arena/index.ts; fi
  npm run -s seq -- --first $F --last $F --tier draft --format hd --force >> /tmp/j13.log 2>&1
  mv out/work/seq/frame-0*${F}-hd-draft.png /tmp/s197-$F$TAG.png 2>> /tmp/j13.log
  sed -i '/TESTLINE/d' src/arena/index.ts
}
FILES="src/arena/lava/fire.ts src/arena/lava/bar.ts src/arena/lava/index.ts src/arena/lava/under.ts src/arena/ground.ts src/arena/props.ts"
for f in $FILES; do cp /tmp/snap4/$f $f; done
npx tsc --noEmit -p . > /tmp/j13i-tsc.log 2>&1; echo "TSC EXIT $?" >> /tmp/j13i-tsc.log
draw 9560 -Jh
draw 9564 -Jh
draw 9558 -Jh
draw 9556 -Jh
draw 9562 -Jh
draw 9566 -Jh
touch /tmp/j13i.done
