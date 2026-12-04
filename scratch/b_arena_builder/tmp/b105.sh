cd /tmp/c8s-head
draw() { # frame, tag, names
  F=$1; TAG=$2; NAMES=$3
  if [ -n "$NAMES" ]; then
    sed -i "175a\\      { const names = '$NAMES'.split(','); let top: THREE.Object3D = root; while (top.parent) top = top.parent; top.traverse((o) => { const mine = o.parent \&\& (o.parent.name === 'arena-lava' || o.parent.name === 'arena-fire-lying'); if (names.includes(o.name) || (mine \&\& names.includes('ro' + o.renderOrder))) o.traverse((q) => q.layers.set(31)) }) } // TESTLINE" src/arena/index.ts
  fi
  npm run -s seq -- --first $F --last $F --tier draft --format preview --force >> /tmp/b105.log 2>&1
  mv out/work/seq/frame-0*${F}-preview-draft.png /tmp/s105-$F-$TAG.png 2>> /tmp/b105.log
  sed -i '/TESTLINE/d' src/arena/index.ts
}
: > /tmp/b105.log
F=10250
draw $F on ""
draw $F noboss boss-look1,look1-gun
draw $F nolava arena-lava
draw $F nowounds arena-wounds
draw $F nowreck arena-wreck
draw $F noafinish arena-finish
draw $F nosky beyond
echo ALLDONE >> /tmp/b105.log
