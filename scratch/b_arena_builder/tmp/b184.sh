cd /tmp/c8s-ring
draw() { # frame, tag, names
  F=$1; TAG=$2; NAMES=$3
  if [ -n "$NAMES" ]; then sed -i "175a\\      { const names = '$NAMES'.split(','); let top: THREE.Object3D = root; while (top.parent) top = top.parent; top.traverse((o) => { if (names.includes(o.name)) o.traverse((q) => q.layers.set(31)) }) } // TESTLINE" src/arena/index.ts; fi
  npm run -s seq -- --first $F --last $F --tier draft --format hd --force >> /tmp/b184.log 2>&1
  mv out/work/seq/frame-0*${F}-hd-draft.png /tmp/s184-$F-$TAG.png 2>> /tmp/b184.log
  sed -i '/TESTLINE/d' src/arena/index.ts
}
: > /tmp/b184.log
draw 10250 nolook1fx boss-look1-fx
echo ALLDONE >> /tmp/b184.log
