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
p='/tmp/c8s-ring/src/arena/ground.ts'
s=open(p).read()
def rep(a,b):
    global s
    assert s.count(a)==1, (a, s.count(a))
    s=s.replace(a,b)
S="dot( totalEmissiveRadiance, vec3( 0.333 ) )"
rep("vec3 arenaGlow = vec3( 0.0 );\\n","vec3 arenaGlow = vec3( 0.0 );\\nvec3 arenaDbg = vec3( 0.0 );\\n")
a="totalEmissiveRadiance += arenaEmber * mix( vec3( 1.9, 0.36, 0.03 ), vec3( 3.6, 1.7, 0.34 ), arenaB ) * arenaB * arenaFlick;"
rep(a, a+" arenaDbg.r = "+S+";")
a="totalEmissiveRadiance += vec3( 0.62, 0.155, 0.023 ) * arenaS * arenaS * arenaSeam * ( 1.0 - arenaW.r ) * mix( 0.5, 1.12, arenaUneven( arenaWp ) );"
rep(a, "arenaDbg.g = "+S+" - arenaDbg.r; "+a+" arenaDbg.b = "+S+" - arenaDbg.r - arenaDbg.g;")
rep("outgoingLight = outgoingLight * arenaDark + arenaGlow;","outgoingLight = arenaDbg;")
open(p,'w').write(s)
PY
draw 9560 -emis
cp /home/user/workspace/wjae/src/arena/ground.ts src/arena/ground.ts
touch /tmp/b240.done
