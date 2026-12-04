cd /tmp/c8s-j15
draw() { # frame, tag, names
  F=$1; TAG=$2; NAMES=$3
  if [ -n "$NAMES" ]; then sed -i "175a\\      { const names = '$NAMES'.split(','); let top: THREE.Object3D = root; while (top.parent) top = top.parent; top.traverse((o) => { if (names.includes(o.name)) o.traverse((q) => q.layers.set(31)) }) } // TESTLINE" src/arena/index.ts; fi
  npm run -s seq -- --first $F --last $F --tier draft --format hd --force >> /tmp/j15.log 2>&1
  mv out/work/seq/frame-0*${F}-hd-draft.png /tmp/s197-$F$TAG.png 2>> /tmp/j15.log
  sed -i '/TESTLINE/d' src/arena/index.ts
}
SIX=arena-fire-flames,arena-fire-flame-bodies,arena-fire-flame-smoke,arena-fire-flame-glow,arena-fire-flame-halo,arena-fire-flame-hearth
draw 9560 -Lg1 arena-slab-bodies
draw 9560 -Lg2 arena-lava
draw 9560 -Lg3 arena-ground
draw 9118 -Le
draw 9135 -Le
draw 9133 -Le
draw 9134 -Le
draw 9136 -Le
touch /tmp/j15g.done
