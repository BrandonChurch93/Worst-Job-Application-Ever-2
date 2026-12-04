cd /tmp/c8s-ring
draw() { # frame, tag, names
  F=$1; TAG=$2; NAMES=$3
  if [ -n "$NAMES" ]; then sed -i "175a\\      { const names = '$NAMES'.split(','); let top: THREE.Object3D = root; while (top.parent) top = top.parent; top.traverse((o) => { if (names.includes(o.name)) o.traverse((q) => q.layers.set(31)) }) } // TESTLINE" src/arena/index.ts; fi
  npm run -s seq -- --first $F --last $F --tier draft --format hd --force >> /tmp/b183.log 2>&1
  mv out/work/seq/frame-0*${F}-hd-draft.png /tmp/s183-$F-$TAG.png 2>> /tmp/b183.log
  sed -i '/TESTLINE/d' src/arena/index.ts
}
: > /tmp/b183.log
draw 10250 nolava arena-lava,arena-lava-standing
draw 10250 nowreck arena-wreck
draw 10250 nofinish arena-finish
draw 10250 nofx fight-fx,boss-look1-fx
echo ALLDONE >> /tmp/b183.log
