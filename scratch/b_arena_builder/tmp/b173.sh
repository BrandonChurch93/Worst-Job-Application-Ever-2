cd /tmp/c8s-ring
draw() { # frame, tag, names
  F=$1; TAG=$2; NAMES=$3
  sed -i "175a\\      { const names = '$NAMES'.split(','); let top: THREE.Object3D = root; while (top.parent) top = top.parent; top.traverse((o) => { if (names.includes(o.name)) o.traverse((q) => q.layers.set(31)) }) } // TESTLINE" src/arena/index.ts
  npm run -s seq -- --first $F --last $F --tier draft --format hd --force >> /tmp/b173.log 2>&1
  mv out/work/seq/frame-0*${F}-hd-draft.png /tmp/s173-$F-$TAG.png 2>> /tmp/b173.log
  sed -i '/TESTLINE/d' src/arena/index.ts
}
: > /tmp/b173.log
draw 8500 nowounds arena-wounds
draw 8500 nowreck arena-wreck
echo ALLDONE >> /tmp/b173.log
