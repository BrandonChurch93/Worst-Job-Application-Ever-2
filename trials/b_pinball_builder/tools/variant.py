s=open('/home/user/workspace/wjae/src/table/real/lights/fx.ts').read()
old="  const rim = new THREE.Mesh(new THREE.RingGeometry(FX.rim * BALL * 0.84, FX.rim * BALL, 48), glow())\n  ;(rim.material as THREE.MeshBasicMaterial).color.setRGB(RIM[0], RIM[1], RIM[2])\n"
assert old in s
new="""  const mid = FX.rim * 0.92
  const steps = 8
  const radii: number[] = []
  const levels: number[] = []
  for (let i = 0; i <= steps; i++) {
    radii.push(0.5 + (mid - 0.012 - 0.5) * (i / steps))
    levels.push(0.3 * (i / steps) * (i / steps))
  }
  radii.push(mid)
  levels.push(1)
  for (let i = steps; i >= 0; i--) {
    radii.push(1 - (1 - mid - 0.012) * (i / steps))
    levels.push(0.3 * (i / steps) * (i / steps))
  }
  const band = new THREE.RingGeometry(1, 2, 64, radii.length - 1)
  const spot = band.getAttribute('position')
  const shade = new Float32Array(spot.count * 3)
  for (let i = 0; i < spot.count; i++) {
    const r = Math.hypot(spot.getX(i), spot.getY(i))
    const n = Math.round((r - 1) * (radii.length - 1))
    spot.setXYZ(i, (spot.getX(i) / r) * radii[n]! * BALL, (spot.getY(i) / r) * radii[n]! * BALL, 0)
    shade.set(RIM.map((c) => c * levels[n]!), i * 3)
  }
  band.setAttribute('color', new THREE.BufferAttribute(shade, 3))
  const rim = new THREE.Mesh(band, glow())
  ;(rim.material as THREE.MeshBasicMaterial).vertexColors = true
  ;(rim.material as THREE.MeshBasicMaterial).depthTest = false
"""
open('/tmp/fx.variant.ts','w').write(s.replace(old,new))
print('ok')
