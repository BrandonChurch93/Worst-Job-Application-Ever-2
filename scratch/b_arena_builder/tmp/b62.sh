cd /tmp/c8s-head
draw() { # frame, tag, names
  F=$1; TAG=$2; NAMES=$3
  if [ -n "$NAMES" ]; then
    sed -i "175a\\      { const names = '$NAMES'.split(','); let top: THREE.Object3D = root; while (top.parent) top = top.parent; top.traverse((o) => { const mine = o.parent \&\& (o.parent.name === 'arena-lava' || o.parent.name === 'arena-fire-lying'); if (names.includes(o.name) || (mine \&\& names.includes('ro' + o.renderOrder))) o.traverse((q) => q.layers.set(31)) }) } // TESTLINE" src/arena/index.ts
  fi
  npm run -s seq -- --first $F --last $F --tier draft --format preview --force >> /tmp/b62.log 2>&1
  mv out/work/seq/frame-0*${F}-preview-draft.png /tmp/s62-$F-$TAG.png 2>> /tmp/b62.log
  sed -i '/TESTLINE/d' src/arena/index.ts
}
: > /tmp/b62.log
F=10250
npm run -s seq -- --first $F --last $F --tier draft --format hd --force >> /tmp/b62.log 2>&1
mv out/work/seq/frame-0*${F}-hd-draft.png /tmp/s62-$F-join.png
draw 10250 wounds arena-wounds
draw 10250 pools ro6.4
echo ALLDONE >> /tmp/b62.log
