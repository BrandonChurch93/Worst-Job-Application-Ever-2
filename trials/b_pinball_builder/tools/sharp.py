p='/home/user/workspace/wjae/src/table/real/lights/show.ts'
s=open(p).read()
s=s.replace("`ringEdge` is how bright the pale blue either side of its white middle is.","`ringEdge` is how bright the pale blue either side of its white middle is, and `ringSharp` how much of the band's width, about its middle, tells the lens that it stands at the ball's distance, so the lens does not spread the band over what lies far behind it.")
s=s.replace("round: 56, ringEdge: 0.6 }","round: 56, ringEdge: 0.6, ringSharp: 0.5 }")
old="  group.add(ring)\n  return { flares, trail, ring,"
assert old in s
new="""  const near = new THREE.Mesh(new THREE.RingGeometry(1, 2, SHOW.round, 1), new THREE.MeshBasicMaterial({ colorWrite: false, depthFunc: THREE.AlwaysDepth, side: THREE.DoubleSide }))
  near.name = 'show-ring-near'
  near.frustumCulled = false
  near.renderOrder = 6
  near.userData.order = 6
  ring.add(near)
  group.add(ring)
  return { flares, trail, ring,"""
s=s.replace(old,new)
old="    edge.needsUpdate = true\n"
assert old in s
new="""    edge.needsUpdate = true
    const near = (f.ring.children[0] as THREE.Mesh).geometry.getAttribute('position') as THREE.BufferAttribute
    for (let i = 0; i < near.count; i++) {
      const way = Math.atan2(near.getY(i), near.getX(i))
      const side = i <= SHOW.round ? -0.5 : 0.5
      near.setXYZ(i, Math.cos(way) * (r + side * SHOW.ringSharp * wide), Math.sin(way) * (r + side * SHOW.ringSharp * wide), 0)
    }
    near.needsUpdate = true
"""
s=s.replace(old,new)
open(p,'w').write(s)
p='/home/user/workspace/wjae/src/table/show.ts'
s=open(p).read()
old="export const HEAT = { seconds: 0.5, full: 5, sparks: 1.5, ring: 1.4, core: 1.5, tint: 0.6 }"
assert old in s
s=s.replace(old,"export const HEAT = { seconds: 0.5, full: 5, sparks: 1.3, ring: 1.4, core: 1.3, tint: 0.6 }")
s=s.replace("from gold to a blue white.","from gold to an electric blue.")
open(p,'w').write(s)
p='/home/user/workspace/wjae/src/table/real/lights/fx.ts'
s=open(p).read()
old="const FIERCE: [number, number, number] = [2.4, 3.1, 3.8]"
assert old in s
s=s.replace(old,"const FIERCE: [number, number, number] = [0.7, 1.5, 3.2]")
open(p,'w').write(s)
print('ok')
