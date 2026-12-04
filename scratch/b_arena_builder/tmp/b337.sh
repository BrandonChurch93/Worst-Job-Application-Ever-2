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
OFF=arena-fire-flames,arena-fire-flame-bodies,arena-fire-flame-smoke,arena-fire-flame-glow,arena-fire-flame-halo
draw 9135 -f4
draw 9118 -f4
draw 9160 -f4
touch /tmp/b337a.done
draw 9134 -f4
draw 9136 -f4
draw 9132 -f4
draw 9135 -f4nf $OFF
draw 9131 -f4
draw 9133 -f4
draw 9137 -f4
draw 9138 -f4
draw 9139 -f4
draw 9118 -f4nf $OFF
draw 9160 -f4nf $OFF
draw 9132 -f4nf $OFF
touch /tmp/b337.done
