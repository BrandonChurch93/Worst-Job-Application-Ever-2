p='/home/user/workspace/wja-view/src/scenes/pinball/kit/fx-pay.ts'
s=open(p).read()
a="    if (kind === 'coins') poseCoins(o, s)\n    else if (kind === 'flock') poseFlock(o, s)\n    else if (kind === 'shards') poseShards(o, s)\n"
assert s.count(a)==1
b=a+"""    { const g0 = globalThis as unknown as { __pay?: Record<string, unknown> }; (g0.__pay ??= {})['id:' + s.id] = (s.v ?? []).slice(0, 12) }
    if (kind === 'coins' || kind === 'flock') {
      const m = o as THREE.InstancedMesh
      const arr = m.instanceMatrix.array
      const pts: number[] = []
      for (let i = 0; i < m.count; i++) { const e = i * 16; pts.push((s.x + arr[e + 12]!) / BALL, (s.y - arr[e + 13]!) / BALL, ((s.z0 ?? 0) + arr[e + 14]!) / BALL, Math.hypot(arr[e + 4]!, arr[e + 5]!, arr[e + 6]!)) }
      const h = (m.userData.hero as { value: THREE.Vector4 }).value
      const g = globalThis as unknown as { __pay?: Record<string, unknown> }
      ;(g.__pay ??= {})[s.id] = { pts, near: (m.userData.near as { value: number }).value, grain: (m.userData.grain as { value: number }).value, band: (m.userData.band as { value: number }).value, hero: [(s.x + h.x) / BALL, (s.y - h.y) / BALL, ((s.z0 ?? 0) + h.z) / BALL, h.w / BALL] }
    }
"""
open('/tmp/fx-keep.ts','w').write(s)
open(p,'w').write(s.replace(a,b))
