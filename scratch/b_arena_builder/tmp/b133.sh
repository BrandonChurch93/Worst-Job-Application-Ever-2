cd /tmp/c8s-ring
draw() { # frame, tag, names
  F=$1; TAG=$2; NAMES=$3
  if [ -n "$NAMES" ]; then
    sed -i "175a\\      { const names = '$NAMES'.split(','); let top: THREE.Object3D = root; while (top.parent) top = top.parent; top.traverse((o) => { const mine = o.parent \&\& (o.parent.name === 'arena-lava' || o.parent.name === 'arena-fire-lying'); if (names.includes(o.name) || (mine \&\& names.includes('ro' + o.renderOrder))) o.traverse((q) => q.layers.set(31)) }) } // TESTLINE" src/arena/index.ts
  fi
  npm run -s seq -- --first $F --last $F --tier draft --format preview --force >> /tmp/b133.log 2>&1
  mv out/work/seq/frame-0*${F}-preview-draft.png /tmp/s133-$F-$TAG.png 2>> /tmp/b133.log
  sed -i '/TESTLINE/d' src/arena/index.ts
}
: > /tmp/b133.log
F=9500
draw $F on ""
draw $F nolying arena-fire-lying
draw $F nostanding arena-fire-standing
draw $F nolavast arena-lava-standing
F=9050
draw $F on ""
draw $F nolavast arena-lava-standing
draw $F nofire arena-fire-standing,arena-fire-lying
F=8262
draw $F on ""
draw $F nolava arena-lava,arena-lava-standing
echo ALLDONE >> /tmp/b133.log
