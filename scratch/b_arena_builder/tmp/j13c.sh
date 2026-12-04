cd /tmp/c8s-j13
draw() { # frame, tag, names
  F=$1; TAG=$2; NAMES=$3
  if [ -n "$NAMES" ]; then sed -i "175a\\      { const names = '$NAMES'.split(','); let top: THREE.Object3D = root; while (top.parent) top = top.parent; top.traverse((o) => { if (names.includes(o.name)) o.traverse((q) => q.layers.set(31)) }) } // TESTLINE" src/arena/index.ts; fi
  npm run -s seq -- --first $F --last $F --tier draft --format hd --force >> /tmp/j13.log 2>&1
  mv out/work/seq/frame-0*${F}-hd-draft.png /tmp/s197-$F$TAG.png 2>> /tmp/j13.log
  sed -i '/TESTLINE/d' src/arena/index.ts
}
draw 9560 -Jtxa arena-wounds,arena-lava
draw 9560 -Jtxb arena-wounds,arena-slab-bodies
draw 9560 -Jtxc arena-wounds,arena-lava-answer,arena-lava-wave-dust,arena-chips,arena-feet,arena-finish,arena-bar,arena-beam-shadows
touch /tmp/j13c.done
