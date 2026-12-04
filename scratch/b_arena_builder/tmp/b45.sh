cd /home/user/workspace/wjae
draw() { # frame, tag, names (comma list, may be empty)
  F=$1; TAG=$2; NAMES=$3
  if [ -n "$NAMES" ]; then
    sed -i "175a\\      { const names = '$NAMES'.split(','); let top: THREE.Object3D = root; while (top.parent) top = top.parent; top.traverse((o) => { if (names.includes(o.name)) o.traverse((q) => q.layers.set(31)) }) } // TESTLINE" src/arena/index.ts
  fi
  npm run -s seq -- --first $F --last $F --tier draft --format hd --force >> /tmp/b45.log 2>&1
  mv out/work/seq/frame-0*${F}-hd-draft.png /tmp/s45-$F-$TAG.png 2>> /tmp/b45.log
  sed -i '/TESTLINE/d' src/arena/index.ts
}
draw 10250 day ""
draw 10166 day ""
draw 10106 day ""
echo THREEDONE >> /tmp/b45.log
draw 9880 beyond beyond
draw 9880 bossfinish finish,finish-fx,finish-quake
draw 9880 wreck arena-finish,arena-wreck,arena-wounds
draw 9880 bosslook boss-look1
echo ALLDONE >> /tmp/b45.log
