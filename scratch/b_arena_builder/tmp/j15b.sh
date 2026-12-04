cd /tmp/c8s-j15
draw() { # frame, tag, names
  F=$1; TAG=$2; NAMES=$3
  if [ -n "$NAMES" ]; then sed -i "175a\\      { const names = '$NAMES'.split(','); let top: THREE.Object3D = root; while (top.parent) top = top.parent; top.traverse((o) => { if (names.includes(o.name)) o.traverse((q) => q.layers.set(31)) }) } // TESTLINE" src/arena/index.ts; fi
  npm run -s seq -- --first $F --last $F --tier draft --format hd --force >> /tmp/j15.log 2>&1
  mv out/work/seq/frame-0*${F}-hd-draft.png /tmp/s197-$F$TAG.png 2>> /tmp/j15.log
  sed -i '/TESTLINE/d' src/arena/index.ts
}
for f in src/arena/lava/index.ts src/arena/lava/fire.ts src/arena/lava/bar.ts src/arena/lava/under.ts src/arena/ground.ts; do cp /tmp/snap16/$f $f; done
npx tsc --noEmit -p . > /tmp/j15b-tsc.log 2>&1; echo "TSC EXIT $?" >> /tmp/j15b-tsc.log
NF=arena-fire-flames,arena-fire-flame-bodies,arena-fire-flame-smoke,arena-fire-flame-glow,arena-fire-flame-halo,arena-fire-flame-hearth
sh /tmp/j13g.sh
cd /tmp/c8s-j15
for F in 9599 9596 9574 9590 9593; do draw $F -La; draw $F -Lb $NF; draw $F -Lc $NF,stand; done
touch /tmp/j15b.done
for T in "arena-chips,arena-feet,arena-beam-shadows,arena-finish" "finish-fx,power-crater,fight-fx,boss-look1-fx" "arena-wreck" "stand" "arena-lava"; do N=$((N+1)); draw 10250 -Kd$N arena-wounds,$T; done
touch /tmp/j15c.done
