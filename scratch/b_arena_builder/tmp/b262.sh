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
p='/tmp/c8s-ring/src/arena/lava/fire.ts'
s=open(p).read()
a="        gl_Position = projectionMatrix * own * vec4( position, 1.0 );\n      }`,\n    fragmentShader: /* glsl */ `\n      uniform float uTime, uRoom;\n      varying vec2 vUv;\n      varying vec3 vOwn;\n      varying float vFace;"
assert s.count(a)==1
s=s.replace(a,"        vRiseK = abs( dot( normalize( rise ), sight ) ); /*TESTLINE*/\n        gl_Position = projectionMatrix * own * vec4( position, 1.0 );\n      }`,\n    fragmentShader: /* glsl */ `\n      uniform float uTime, uRoom;\n      varying vec2 vUv;\n      varying vec3 vOwn;\n      varying float vFace;\n      varying float vRiseK;")
a="      varying float vFace;\n      void main() {\n        vUv = uv;"
assert s.count(a)==1
s=s.replace(a,"      varying float vFace;\n      varying float vRiseK;\n      void main() {\n        vUv = uv;")
a="        gl_FragColor = vec4( c * a, a * add );"
assert s.count(a)==1
s=s.replace(a,"        vec3 dbgC = vRiseK < 0.6 ? vec3( 1.0, 1.0, 1.0 ) : vRiseK < 0.75 ? vec3( 0.0, 1.0, 0.0 ) : vRiseK < 0.87 ? vec3( 0.0, 0.3, 1.0 ) : vec3( 1.0, 0.0, 1.0 );\n        gl_FragColor = vec4( dbgC * a * 0.8, a );")
open(p,'w').write(s)
PY
draw 9135 -dbg6
cp /home/user/workspace/wjae/src/arena/lava/fire.ts src/arena/lava/fire.ts
touch /tmp/b262.done
