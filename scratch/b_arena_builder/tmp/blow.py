p='/home/user/workspace/wjae/src/arena/lava/fire.ts'; s=open(p).read()
def rep(a,b):
    global s
    assert a in s, a[:60]
    s=s.replace(a,b,1)
rep("      uArrow: { value: new THREE.Vector3() }, uArrowR: { value: 0 }\n    },","      uArrow: { value: new THREE.Vector3() }, uArrowR: { value: 0 },\n      // The finishing blast blows the smoke out to both sides of its line: the line, and how far a column's top is carried (px).\n      uBlow: lavaBeamLine, uBlowK: { value: 0 }\n    },")
rep("      uniform vec3 uBoss, uArrow;\n      varying vec3 vRib;","      uniform vec3 uBoss, uArrow;\n      uniform vec4 uBlow;\n      uniform float uBlowK;\n      varying vec3 vRib;")
rep("""      void main() {
        // What stands is stood upright by a matrix that is not affine: divide.
        vec4 c4 = modelViewMatrix * vec4( position, 1.0 );
        vec3 c = c4.xyz / c4.w;
        vec4 d4 = modelViewMatrix * vec4( aNext, 1.0 );""","""      vec3 blown( vec3 p, float up ) {
        vec2 e = uBlow.zw - uBlow.xy;
        float u = clamp( dot( aFoot.xy - uBlow.xy, e ) / max( dot( e, e ), 1.0 ), 0.0, 1.0 );
        vec2 off = aFoot.xy - uBlow.xy - e * u;
        float gap = length( off );
        return p + vec3( off / max( gap, 1.0 ) * uBlowK * up * up * exp( - gap / ${C.blownReach.toFixed(1)} ), 0.0 );
      }
      void main() {
        // What stands is stood upright by a matrix that is not affine: divide.
        vec4 c4 = modelViewMatrix * vec4( blown( position, aRib.y ), 1.0 );
        vec3 c = c4.xyz / c4.w;
        vec4 d4 = modelViewMatrix * vec4( blown( aNext, aRib.y + ${(1 / 48).toFixed(4)} ), 1.0 );""")
rep("    bar: [40, 130] as readonly [number, number], arrow: 120, arrowBehind: 80,","    bar: [40, 130] as readonly [number, number], arrow: 120, arrowBehind: 80,\n    // The finishing blast blows them out to both sides of its line: how far the top of one beside the line is carried (px) and the distance from the line at which that has fallen to about a third.\n    blownBy: 560, blownReach: 700,")
rep("        colStuff.uniforms.uTime!.value = t2\n","        colStuff.uniforms.uTime!.value = t2\n        colStuff.uniforms.uBlowK!.value = C.blownBy * lavaBeamK.value.y\n")
open(p,'w').write(s)
