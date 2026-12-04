cd /home/user/workspace/wjae
draw() { # frame, tag, names (comma list, may be empty)
  F=$1; TAG=$2; NAMES=$3
  if [ -n "$NAMES" ]; then
    sed -i "175a\\      { const names = '$NAMES'.split(','); let top: THREE.Object3D = root; while (top.parent) top = top.parent; top.traverse((o) => { if (names.includes(o.name)) o.traverse((q) => q.layers.set(31)) }) } // TESTLINE" src/arena/index.ts
  fi
  npm run -s seq -- --first $F --last $F --tier draft --format hd --force >> /tmp/b44.log 2>&1
  mv out/work/seq/frame-0*${F}-hd-draft.png /tmp/s44-$F-$TAG.png 2>> /tmp/b44.log
  sed -i '/TESTLINE/d' src/arena/index.ts
}
draw 10250 day ""
draw 10166 day ""
draw 10106 day ""
echo ALLDONE >> /tmp/b44.log
