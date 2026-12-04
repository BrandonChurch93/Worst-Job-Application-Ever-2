cd /home/user/workspace/wjae
draw() { # frame, tag, names
  F=$1; TAG=$2; NAMES=$3
  if [ -n "$NAMES" ]; then
    sed -i "175a\\      { const names = '$NAMES'.split(','); let top: THREE.Object3D = root; while (top.parent) top = top.parent; top.traverse((o) => { const mine = o.parent \&\& (o.parent.name === 'arena-lava' || o.parent.name === 'arena-fire-lying'); if (names.includes(o.name) || (mine \&\& names.includes('ro' + o.renderOrder))) o.traverse((q) => q.layers.set(31)) }) } // TESTLINE" src/arena/index.ts
  fi
  npm run -s seq -- --first $F --last $F --tier draft --format hd --force >> /tmp/b56.log 2>&1
  mv out/work/seq/frame-0*${F}-hd-draft.png /tmp/s56-$F-$TAG.png 2>> /tmp/b56.log
  sed -i '/TESTLINE/d' src/arena/index.ts
}
draw 8780 firestand arena-fire-standing
draw 8780 lavastand arena-lava-standing
echo ALLDONE >> /tmp/b56.log
