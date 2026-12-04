cd /tmp/c8s-ring
FILES="src/arena/lava/fire.ts src/arena/lava/bar.ts src/arena/lava/index.ts src/arena/lava/under.ts src/arena/ground.ts src/arena/props.ts src/arena/finish.ts"
draw() { # frame, tag, names
  F=$1; TAG=$2; NAMES=$3
  if [ -n "$NAMES" ]; then sed -i "175a\\      { const names = '$NAMES'.split(','); let top: THREE.Object3D = root; while (top.parent) top = top.parent; top.traverse((o) => { if (names.includes(o.name)) o.traverse((q) => q.layers.set(31)) }) } // TESTLINE" src/arena/index.ts; fi
  npm run -s seq -- --first $F --last $F --tier draft --format hd --force >> /tmp/b197.log 2>&1
  mv out/work/seq/frame-0*${F}-hd-draft.png /tmp/s197-$F$TAG.png 2>> /tmp/b197.log
  sed -i '/TESTLINE/d' src/arena/index.ts
}
for f in src/arena/lava/index.ts src/arena/lava/fire.ts src/arena/lava/bar.ts src/arena/lava/under.ts src/arena/ground.ts; do cp /tmp/snap18/$f $f; done
draw 9135 -h4
draw 9135 -h4w arena-wounds
draw 9135 -h4l arena-lava
draw 9118 -h4
draw 9160 -h4
draw 9134 -h4
draw 9136 -h4
draw 9133 -h4
touch /tmp/b358.done
