cd /home/user/workspace/wjae
draw() { # frame, tag, names (comma list, may be empty)
  F=$1; TAG=$2; NAMES=$3
  if [ -n "$NAMES" ]; then
    sed -i "175a\\      { const names = '$NAMES'.split(','); let top: THREE.Object3D = root; while (top.parent) top = top.parent; top.traverse((o) => { if (names.includes(o.name)) o.traverse((q) => q.layers.set(31)) }) } // TESTLINE" src/arena/index.ts
  fi
  npm run -s seq -- --first $F --last $F --tier draft --format hd --force >> /tmp/b43.log 2>&1
  mv out/work/seq/frame-0*${F}-hd-draft.png /tmp/s43-$F-$TAG.png 2>> /tmp/b43.log
  sed -i '/TESTLINE/d' src/arena/index.ts
}
draw 10106 bosslook boss-look1
draw 10106 bossfx boss-look1-fx
echo ALLDONE >> /tmp/b43.log
