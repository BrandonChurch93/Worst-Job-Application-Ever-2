cd /tmp/c8s-j15
draw() { # frame, tag, names
  F=$1; TAG=$2; NAMES=$3
  if [ -n "$NAMES" ]; then sed -i "175a\\      { const names = '$NAMES'.split(','); let top: THREE.Object3D = root; while (top.parent) top = top.parent; top.traverse((o) => { if (names.includes(o.name)) o.traverse((q) => q.layers.set(31)) }) } // TESTLINE" src/arena/index.ts; fi
  npm run -s seq -- --first $F --last $F --tier draft --format hd --force >> /tmp/j15.log 2>&1
  mv out/work/seq/frame-0*${F}-hd-draft.png /tmp/s197-$F$TAG.png 2>> /tmp/j15.log
  sed -i '/TESTLINE/d' src/arena/index.ts
}
draw 10106 -Ma
draw 10106 -Mb arena-after-smoke
draw 10066 -Ma
draw 10156 -Ma
draw 10206 -Ma
draw 10237 -Ma
draw 10237 -Mb arena-after-smoke
draw 10066 -Mb arena-after-smoke
draw 10156 -Mb arena-after-smoke
touch /tmp/j15m.done
