cd /tmp/c8s-head
draw() { # frame, tag, names
  F=$1; TAG=$2; NAMES=$3
  if [ -n "$NAMES" ]; then
    sed -i "175a\\      { const names = '$NAMES'.split(','); let top: THREE.Object3D = root; while (top.parent) top = top.parent; top.traverse((o) => { const mine = o.parent \&\& (o.parent.name === 'arena-lava' || o.parent.name === 'arena-fire-lying'); if (names.includes(o.name) || (mine \&\& names.includes('ro' + o.renderOrder))) o.traverse((q) => q.layers.set(31)) }) } // TESTLINE" src/arena/index.ts
  fi
  npm run -s seq -- --first $F --last $F --tier draft --format preview --force >> /tmp/b51.log 2>&1
  mv out/work/seq/frame-0*${F}-preview-draft.png /tmp/s51-$F-$TAG.png 2>> /tmp/b51.log
  sed -i '/TESTLINE/d' src/arena/index.ts
}
draw 10250 on ""
draw 10250 mine arena-lava,arena-lava-standing
draw 10250 wounds arena-wounds
draw 10250 both arena-wounds,arena-lava,arena-lava-standing
echo ALLDONE >> /tmp/b51.log
