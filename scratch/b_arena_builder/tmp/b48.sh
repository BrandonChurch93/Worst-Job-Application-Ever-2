cd /home/user/workspace/wjae
draw() { # frame, tag, names
  F=$1; TAG=$2; NAMES=$3
  if [ -n "$NAMES" ]; then
    sed -i "175a\\      { const names = '$NAMES'.split(','); let top: THREE.Object3D = root; while (top.parent) top = top.parent; top.traverse((o) => { const mine = o.parent \&\& (o.parent.name === 'arena-lava' || o.parent.name === 'arena-fire-lying'); if (names.includes(o.name) || (mine \&\& names.includes('ro' + o.renderOrder))) o.traverse((q) => q.layers.set(31)) }) } // TESTLINE" src/arena/index.ts
  fi
  npm run -s seq -- --first $F --last $F --tier draft --format preview --force >> /tmp/b48.log 2>&1
  mv out/work/seq/frame-0*${F}-preview-draft.png /tmp/s48-$F-$TAG.png 2>> /tmp/b48.log
  sed -i '/TESTLINE/d' src/arena/index.ts
}
draw 10250 w-marks arena-wounds,ro6.1
draw 10250 w-pools arena-wounds,ro6.4
draw 10250 w-standing arena-wounds,arena-lava-standing
draw 10250 w-seams arena-wounds,ro6,ro7
draw 10250 w-joints arena-wounds,ro6.2
echo ALLDONE >> /tmp/b48.log
