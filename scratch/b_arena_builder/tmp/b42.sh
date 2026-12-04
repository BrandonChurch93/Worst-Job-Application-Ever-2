cd /home/user/workspace/wjae
draw() { # frame, tag, names (comma list, may be empty)
  F=$1; TAG=$2; NAMES=$3
  if [ -n "$NAMES" ]; then
    sed -i "175a\\      { const names = '$NAMES'.split(','); let top: THREE.Object3D = root; while (top.parent) top = top.parent; top.traverse((o) => { if (names.includes(o.name)) o.traverse((q) => q.layers.set(31)) }) } // TESTLINE" src/arena/index.ts
  fi
  npm run -s seq -- --first $F --last $F --tier draft --format hd --force >> /tmp/b42.log 2>&1
  mv out/work/seq/frame-0*${F}-hd-draft.png /tmp/s42-$F-$TAG.png 2>> /tmp/b42.log
  sed -i '/TESTLINE/d' src/arena/index.ts
}
draw 10106 wounds arena-wounds
draw 10106 wreckfinish arena-finish,arena-wreck
draw 10106 bossfinish finish,finish-fx,finish-quake
draw 10106 weapons ring,halo,star,glint,pool,tail,flecks,smoke,dust
draw 9880 on ""
draw 9880 lava arena-lava,arena-lava-standing
draw 9880 bodies arena-slab-bodies
echo ALLDONE >> /tmp/b42.log
