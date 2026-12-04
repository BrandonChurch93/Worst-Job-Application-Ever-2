#!/bin/bash
cd /home/user/workspace/pin741
F=src/table/real/lights/pinfx.ts
cp $F /home/user/workspace/tmp/lights.tl.ts
tog() {
  python3 - "$1" "$2" "$3" <<'PY'
import sys
p='/home/user/workspace/pin741/src/table/real/lights/pinfx.ts'
s=open(p).read(); assert s.count(sys.argv[2])==1, sys.argv[1]
open(p,'w').write(s.replace(sys.argv[2],sys.argv[3]))
PY
  rm -rf out/work/pinfx/$1
  node pipeline/change002/pinfx-frames.mjs --event drain --frames 6552 --format hd --columns 1 --keep --name "$1" >/dev/null 2>&1
  cp /home/user/workspace/tmp/lights.tl.ts $F
  echo "$1 done"
}
tog tH "  b.mat.uniforms.uRide!.value = rideNow
  b.mesh.visible = n > 0" "  b.mat.uniforms.uRide!.value = rideNow
  b.mesh.visible = false"
tog tM "  gl_FragColor = vec4(rgb * keep * (1.0 - line) + vec3(0.07, 0.04, 0.025) * line, a * keep + line * (1.0 - a * keep));" "  gl_FragColor = kind > 15.5 ? vec4(1.0, 0.0, 1.0, 1.0) : vec4(rgb * keep * (1.0 - line) + vec3(0.07, 0.04, 0.025) * line, a * keep + line * (1.0 - a * keep));"
cmp -s $F /home/user/workspace/tmp/lights.tl.ts && echo restored
