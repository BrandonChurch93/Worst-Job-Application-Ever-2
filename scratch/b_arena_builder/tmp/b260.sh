cd /tmp/c8s-ring
for f in src/arena/lava/fire.ts src/arena/lava/bar.ts src/arena/lava/index.ts src/arena/lava/under.ts src/arena/ground.ts src/arena/props.ts src/arena/finish.ts; do cp /home/user/workspace/wjae/$f $f; done
draw() { # frame, tag, names
  F=$1; TAG=$2; NAMES=$3
  if [ -n "$NAMES" ]; then sed -i "175a\\      { const names = '$NAMES'.split(','); let top: THREE.Object3D = root; while (top.parent) top = top.parent; top.traverse((o) => { if (names.includes(o.name)) o.traverse((q) => q.layers.set(31)) }) } // TESTLINE" src/arena/index.ts; fi
  npm run -s seq -- --first $F --last $F --tier draft --format hd --force >> /tmp/b197.log 2>&1
  mv out/work/seq/frame-0*${F}-hd-draft.png /tmp/s197-$F$TAG.png 2>> /tmp/b197.log
  sed -i '/TESTLINE/d' src/arena/index.ts
}
python3 - <<'PY'
p='/tmp/c8s-ring/src/arena/lava/index.ts'
s=open(p).read()
a="gl_FragColor = vec4( c * cover, cover );"
assert s.count(a)==1
s=s.replace(a,"gl_FragColor = vec4( c * cover, cover ); if ( meltK > 0.5 ) gl_FragColor = vec4( vec3( heat, 0.0, heat ) * cover, cover ); else if ( vSunk > 0.5 ) gl_FragColor = vec4( vec3( 0.0, 0.2 + heat, 0.0 ) * cover, cover ); /*TESTLINE*/")
open(p,'w').write(s)
PY
draw 9135 -dbg5 arena-fire-standing
cp /home/user/workspace/wjae/src/arena/lava/index.ts src/arena/lava/index.ts
touch /tmp/b260.done
