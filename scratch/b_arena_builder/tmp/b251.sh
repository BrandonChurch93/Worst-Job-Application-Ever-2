cd /tmp/c8s-ring
for f in src/arena/lava/fire.ts src/arena/lava/bar.ts src/arena/lava/index.ts src/arena/lava/under.ts src/arena/ground.ts src/arena/props.ts src/arena/finish.ts; do cp /home/user/workspace/wjae/$f $f; done
draw() { # frame, tag, names
  F=$1; TAG=$2; NAMES=$3
  if [ -n "$NAMES" ]; then sed -i "175a\\      { const names = '$NAMES'.split(','); let top: THREE.Object3D = root; while (top.parent) top = top.parent; top.traverse((o) => { if (names.includes(o.name)) o.traverse((q) => q.layers.set(31)) }) } // TESTLINE" src/arena/index.ts; fi
  npm run -s seq -- --first $F --last $F --tier draft --format hd --force >> /tmp/b197.log 2>&1
  mv out/work/seq/frame-0*${F}-hd-draft.png /tmp/s197-$F$TAG.png 2>> /tmp/b197.log
  sed -i '/TESTLINE/d' src/arena/index.ts
}
drawro() { # frame, tag, orders
  F=$1; TAG=$2; ORD=$3
  sed -i "175a\\      { const ord = [$ORD]; let top: THREE.Object3D = root; while (top.parent) top = top.parent; top.traverse((o) => { if (o.name === 'arena-fire-standing') o.traverse((q) => q.layers.set(31)); if (o.name === 'arena-lava') o.traverse((q) => { if (ord.includes(q.renderOrder)) q.layers.set(31) }) }) } // TESTLINE" src/arena/index.ts
  npm run -s seq -- --first $F --last $F --tier draft --format hd --force >> /tmp/b197.log 2>&1
  mv out/work/seq/frame-0*${F}-hd-draft.png /tmp/s197-$F$TAG.png 2>> /tmp/b197.log
  sed -i '/TESTLINE/d' src/arena/index.ts
}
drawro 9135 -ro6 6
drawro 9135 -ro63 6.3
drawro 9135 -ro64 6.4
drawro 9135 -ro7 7
drawro 9135 -ro612 6.1,6.2
touch /tmp/b251.done
