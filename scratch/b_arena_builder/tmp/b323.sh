cd /tmp/c8s-ring
FILES="src/arena/lava/fire.ts src/arena/lava/bar.ts src/arena/lava/index.ts src/arena/lava/under.ts src/arena/ground.ts src/arena/props.ts src/arena/finish.ts"
draw() { # frame, tag, names
  F=$1; TAG=$2; NAMES=$3
  if [ -n "$NAMES" ]; then sed -i "175a\\      { const names = '$NAMES'.split(','); let top: THREE.Object3D = root; while (top.parent) top = top.parent; top.traverse((o) => { if (names.includes(o.name)) o.traverse((q) => q.layers.set(31)) }) } // TESTLINE" src/arena/index.ts; fi
  npm run -s seq -- --first $F --last $F --tier draft --format hd --force >> /tmp/b197.log 2>&1
  mv out/work/seq/frame-0*${F}-hd-draft.png /tmp/s197-$F$TAG.png 2>> /tmp/b197.log
  sed -i '/TESTLINE/d' src/arena/index.ts
}
for f in $FILES; do cp /tmp/snap2/$f $f; done
draw 9135 -e6
touch /tmp/b323.one
for F in 9131 9132 9133 9134 9136 9137 9138 9139; do draw $F -e6; done
touch /tmp/b323.nine
draw 9135 -e6nf arena-fire-flames,arena-fire-flame-bodies,arena-fire-flame-smoke,arena-fire-flame-glow
draw 9118 -e6
draw 9160 -e6
touch /tmp/b323.done
