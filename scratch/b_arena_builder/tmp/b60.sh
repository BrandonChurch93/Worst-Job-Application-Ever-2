cd /tmp/c8s-head
draw() { # frame, tag, names
  F=$1; TAG=$2; NAMES=$3
  if [ -n "$NAMES" ]; then
    sed -i "175a\\      { const names = '$NAMES'.split(','); let top: THREE.Object3D = root; while (top.parent) top = top.parent; top.traverse((o) => { const mine = o.parent \&\& (o.parent.name === 'arena-lava' || o.parent.name === 'arena-fire-lying'); if (names.includes(o.name) || (mine \&\& names.includes('ro' + o.renderOrder))) o.traverse((q) => q.layers.set(31)) }) } // TESTLINE" src/arena/index.ts
  fi
  npm run -s seq -- --first $F --last $F --tier draft --format preview --force >> /tmp/b60.log 2>&1
  mv out/work/seq/frame-0*${F}-preview-draft.png /tmp/s60-$F-$TAG.png 2>> /tmp/b60.log
  sed -i '/TESTLINE/d' src/arena/index.ts
}
draw 10250 both arena-wounds,arena-lava,arena-lava-standing
draw 10250 b-arenafinish arena-wounds,arena-lava,arena-lava-standing,arena-finish
draw 10250 b-arenawreck arena-wounds,arena-lava,arena-lava-standing,arena-wreck
draw 10250 b-look1fx arena-wounds,arena-lava,arena-lava-standing,boss-look1-fx
draw 10250 b-finish arena-wounds,arena-lava,arena-lava-standing,finish
echo ALLDONE >> /tmp/b60.log
