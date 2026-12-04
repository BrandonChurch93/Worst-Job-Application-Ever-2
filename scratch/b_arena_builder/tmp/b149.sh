cd /tmp/c8s-ring
draw() { # frame, tag, names
  F=$1; TAG=$2; NAMES=$3
  sed -i "175a\\      { const names = '$NAMES'.split(','); let top: THREE.Object3D = root; while (top.parent) top = top.parent; top.traverse((o) => { if (names.includes(o.name)) o.traverse((q) => q.layers.set(31)) }) } // TESTLINE" src/arena/index.ts
  npm run -s seq -- --first $F --last $F --tier draft --format preview --force >> /tmp/b149.log 2>&1
  mv out/work/seq/frame-0*${F}-preview-draft.png /tmp/s149-$F-$TAG.png 2>> /tmp/b149.log
  sed -i '/TESTLINE/d' src/arena/index.ts
}
: > /tmp/b149.log
F=9135
draw $F on none-such
draw $F nofirestanding arena-fire-standing
draw $F nolavastanding arena-lava-standing
draw $F nofirelying arena-fire-lying
echo ALLDONE >> /tmp/b149.log
