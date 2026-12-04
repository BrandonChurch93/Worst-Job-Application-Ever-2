cd /tmp/c8s-head
draw() { # frame, tag, names
  F=$1; TAG=$2; NAMES=$3
  if [ -n "$NAMES" ]; then
    sed -i "175a\\      { const names = '$NAMES'.split(','); let top: THREE.Object3D = root; while (top.parent) top = top.parent; top.traverse((o) => { const mine = o.parent \&\& (o.parent.name === 'arena-lava' || o.parent.name === 'arena-fire-lying'); if (names.includes(o.name) || (mine \&\& names.includes('ro' + o.renderOrder))) o.traverse((q) => q.layers.set(31)) }) } // TESTLINE" src/arena/index.ts
  fi
  npm run -s seq -- --first $F --last $F --tier draft --format preview --force >> /tmp/b88.log 2>&1
  mv out/work/seq/frame-0*${F}-preview-draft.png /tmp/s88-$F-$TAG.png 2>> /tmp/b88.log
  sed -i '/TESTLINE/d' src/arena/index.ts
}
: > /tmp/b88.log
for F in 10106 10166 10370; do
npm run -s seq -- --first $F --last $F --tier draft --format hd --force >> /tmp/b88.log 2>&1
mv out/work/seq/frame-0*${F}-hd-draft.png /tmp/s88-$F-join.png
done
for F in 10250 10166; do
draw $F on ""
draw $F noboss boss-look1,look1-gun
draw $F nolava arena-lava
draw $F nowreck arena-wounds,arena-wreck,arena-finish
draw $F nosky beyond
draw $F nofinish finish
done
echo ALLDONE >> /tmp/b88.log
