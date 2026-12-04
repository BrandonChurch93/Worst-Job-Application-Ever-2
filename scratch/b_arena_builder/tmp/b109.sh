cd /tmp/c8s-ring
draw() { # frame, tag, names
  F=$1; TAG=$2; NAMES=$3
  if [ -n "$NAMES" ]; then
    sed -i "175a\\      { const names = '$NAMES'.split(','); let top: THREE.Object3D = root; while (top.parent) top = top.parent; top.traverse((o) => { const mine = o.parent \&\& (o.parent.name === 'arena-lava' || o.parent.name === 'arena-fire-lying'); if (names.includes(o.name) || (mine \&\& names.includes('ro' + o.renderOrder))) o.traverse((q) => q.layers.set(31)) }) } // TESTLINE" src/arena/index.ts
  fi
  npm run -s seq -- --first $F --last $F --tier draft --format preview --force >> /tmp/b109.log 2>&1
  mv out/work/seq/frame-0*${F}-preview-draft.png /tmp/s109-$F-$TAG.png 2>> /tmp/b109.log
  sed -i '/TESTLINE/d' src/arena/index.ts
}
: > /tmp/b109.log
(cd /tmp/c8s-head; for f in src/arena/lava/index.ts src/arena/lava/under.ts src/arena/clear.ts; do cp /home/user/workspace/wjae/$f $f; done
npm run -s seq -- --first 10250 --last 10250 --tier draft --format hd --force >> /tmp/b109.log 2>&1
mv out/work/seq/frame-0*10250-hd-draft.png /tmp/s109-10250-join.png)
F=8850
draw $F on ""
draw $F nolava arena-lava
draw $F nowounds arena-wounds,arena-wreck
draw $F nobodies arena-slab-bodies
echo ALLDONE >> /tmp/b109.log
