cd /tmp/c8s-ring
draw() { # frame, tag, names
  F=$1; TAG=$2; NAMES=$3
  if [ -n "$NAMES" ]; then
    sed -i "175a\\      { const names = '$NAMES'.split(','); let top: THREE.Object3D = root; while (top.parent) top = top.parent; top.traverse((o) => { const mine = o.parent \&\& (o.parent.name === 'arena-lava' || o.parent.name === 'arena-fire-lying'); if (names.includes(o.name) || (mine \&\& names.includes('ro' + o.renderOrder))) o.traverse((q) => q.layers.set(31)) }) } // TESTLINE" src/arena/index.ts
  fi
  npm run -s seq -- --first $F --last $F --tier draft --format preview --force >> /tmp/b112.log 2>&1
  mv out/work/seq/frame-0*${F}-preview-draft.png /tmp/s112-$F-$TAG.png 2>> /tmp/b112.log
  sed -i '/TESTLINE/d' src/arena/index.ts
}
: > /tmp/b112.log
F=8762
draw $F on ""
draw $F nowave arena-lava-wave-0,arena-lava-wave-wall-0,arena-lava-wave-front-0,arena-lava-wave-dust,arena-lava-wave-1,arena-lava-wave-wall-1,arena-lava-wave-front-1
draw $F nolava arena-lava
echo ALLDONE >> /tmp/b112.log
