cd /tmp/c8s-head
draw() { # frame, tag, names
  F=$1; TAG=$2; NAMES=$3
  if [ -n "$NAMES" ]; then
    sed -i "175a\\      { const names = '$NAMES'.split(','); let top: THREE.Object3D = root; while (top.parent) top = top.parent; top.traverse((o) => { const mine = o.parent \&\& (o.parent.name === 'arena-lava' || o.parent.name === 'arena-fire-lying'); if (names.includes(o.name) || (mine \&\& names.includes('ro' + o.renderOrder))) o.traverse((q) => q.layers.set(31)) }) } // TESTLINE" src/arena/index.ts
  fi
  npm run -s seq -- --first $F --last $F --tier draft --format preview --force >> /tmp/b106.log 2>&1
  mv out/work/seq/frame-0*${F}-preview-draft.png /tmp/s106-$F-$TAG.png 2>> /tmp/b106.log
  sed -i '/TESTLINE/d' src/arena/index.ts
}
: > /tmp/b106.log
F=10250
draw $F nolying arena-fire-lying
draw $F nostanding arena-fire-standing,arena-lava-standing
draw $F nomarks ro6.1
draw $F nofloorlit ro6.3
draw $F noro11 ro11
draw $F nopools ro6.4
draw $F nochannels ro6,ro7,ro6.2
echo ALLDONE >> /tmp/b106.log
