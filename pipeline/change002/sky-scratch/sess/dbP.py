import sys
p=sys.argv[1]+'/src/cursor/model/effects.ts'
s=open(p).read()
a="  gl_FragColor = vec4( vTint.rgb * uKeyColour * lit, alpha );\n"
assert s.count(a)==1
s=s.replace(a,a+"""  if ( uDbg > 0.5 && uDbg < 1.5 ) gl_FragColor = vec4( wide.g, fine.b, cloud, 1.0 );
  if ( uDbg > 1.5 && uDbg < 2.5 ) gl_FragColor = vec4( vec3( lit * 0.5 ), 1.0 );
  if ( uDbg > 2.5 && uDbg < 3.5 ) gl_FragColor = vec4( vTint.rgb * 0.5, 1.0 );
  if ( uDbg > 3.5 ) gl_FragColor = vec4( vTint.a * 4.0, thick, facing, 1.0 );
""")
a="uniform vec3 uKeyColour;\nvarying vec3 vN;"
assert s.count(a)==1
s=s.replace(a,"uniform float uDbg;\n"+a)
a="        uKeyColour: { value: new THREE.Vector3(...picture.key.colour) }\n"
assert s.count(a)==1
s=s.replace(a,a.rstrip("\n")+",\n        uDbg: { value: 0 }\n")
a="    this.sweat(look, surface)\n    this.cloud(look, surface)\n"
assert s.count(a)==1
s=s.replace(a,a+"    ;(this.puffs.material as THREE.ShaderMaterial).uniforms.uDbg!.value = Number(((globalThis as { __cone?: string }).__cone ?? '').replace('dbg', '')) || 0\n")
open(p,'w').write(s)
