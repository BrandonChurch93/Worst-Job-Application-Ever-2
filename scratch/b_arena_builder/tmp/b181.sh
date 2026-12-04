cd /tmp/c8s-ring
draw() { # frame, tag, names
  F=$1; TAG=$2; NAMES=$3
  if [ -n "$NAMES" ]; then sed -i "175a\\      { const names = '$NAMES'.split(','); let top: THREE.Object3D = root; while (top.parent) top = top.parent; top.traverse((o) => { if (names.includes(o.name)) o.traverse((q) => q.layers.set(31)) }) } // TESTLINE" src/arena/index.ts; fi
  npm run -s seq -- --first $F --last $F --tier draft --format hd --force >> /tmp/b181.log 2>&1
  mv out/work/seq/frame-0*${F}-hd-draft.png /tmp/s181-$F-$TAG.png 2>> /tmp/b181.log
  sed -i '/TESTLINE/d' src/arena/index.ts
}
: > /tmp/b181.log
draw 10250 plain ""
draw 10250 nocols arena-fire-smoke-columns
draw 10250 nowounds arena-wounds
draw 10250 nofire arena-fire-lying,arena-fire-standing,arena-fire-smoke-columns
echo ALLDONE >> /tmp/b181.log
