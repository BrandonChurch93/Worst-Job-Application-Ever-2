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
for F in 9135 9134 9136 9118 9160; do draw $F -g1; done
touch /tmp/b348a.done
draw 9135 -g1nf $OFF
draw 9118 -g1nf $OFF
draw 9160 -g1nf $OFF
draw 9132 -g1
draw 9132 -g1nf $OFF
for F in 9131 9133 9137 9138 9139; do draw $F -g1; done
touch /tmp/b348.done
