cd /tmp/c8s-ring
draw() { # frame, tag, names
  F=$1; TAG=$2; NAMES=$3
  sed -i "175a\\      { const names = '$NAMES'.split(','); let top: THREE.Object3D = root; while (top.parent) top = top.parent; top.traverse((o) => { if (names.includes(o.name)) o.traverse((q) => q.layers.set(31)) }) } // TESTLINE" src/arena/index.ts
  npm run -s seq -- --first $F --last $F --tier draft --format preview --force >> /tmp/b150.log 2>&1
  mv out/work/seq/frame-0*${F}-preview-draft.png /tmp/s150-$F-$TAG.png 2>> /tmp/b150.log
  sed -i '/TESTLINE/d' src/arena/index.ts
}
: > /tmp/b150.log
F=9135
draw $F nolava arena-lava
draw $F nowounds arena-wounds
draw $F noslabs arena-slab-bodies
echo ALLDONE >> /tmp/b150.log
