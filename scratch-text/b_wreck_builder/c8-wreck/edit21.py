import re
R='/home/user/workspace/wja-scratch/c8/wreck-wt/'
def rep(p,a,b,n=1):
    s=open(R+p).read(); assert s.count(a)==n,(p,a[:60],s.count(a)); open(R+p,'w').write(s.replace(a,b))

# A. the legs rule: the standing figure is reached through the finish only.
rep('src/arena/wounds/arrow.ts',"import { feetFor } from '../../cursor/stand/rig'\nimport { finishShot, marksOf } from '../../boss/finish/camera'","import { feetFor, finishShot, marksOf } from '../../boss/finish/camera'")

# B. walls opened outward.
rep('src/arena/wounds/furrow.ts',"  foot: 0.74, mid: 1.04,","  // (The Builder, 1:17 PM MT: walls opened outward, the near wall dark, the far wall lit; a broad torn pit is accepted.)\n  foot: 0.46, mid: 0.88,")
rep('src/arena/wounds/stuff.ts',"pow( smoothstep( 0.4, 0.98, vS.x ), 2.2 )","pow( smoothstep( 0.22, 0.98, vS.x ), 1.7 )")
rep('src/arena/wounds/stuff.ts',"vec3 wall = mix( lipCol, vec3( 0.1, 0.088, 0.078 ) * layer","vec3 wall = mix( lipCol, vec3( 0.17, 0.15, 0.135 ) * layer")

# C. the bed deepens for as long as the beam burns.
rep('src/arena/wounds/stuff.ts',"const HOLE_VERTEX = /* glsl */ `\nuniform vec3 uEye;\nuniform float uLift;","const HOLE_VERTEX = /* glsl */ `\nuniform vec3 uEye;\nuniform float uLift;\nuniform float uFrame;")
rep('src/arena/wounds/stuff.ts',"  float t = ( uEye.z - uLift ) / max( 1e-3, uEye.z - position.z );\n  vec3 x = uEye + ( position - uEye ) * t;","  vec3 at = position;\n#ifdef FURROW\n  // (The Builder, 1:17 PM MT: the bed deepening for as long as the beam burns.) aD.z, aD.w are the bed's cooling numbers; aAmp.z: the share of its depth the cut has when the head passes.\n  at.z *= mix( aAmp.z, 1.0, smoothstep( 0.0, 1.0, ( uFrame - aC.w ) / max( 1.0, aAmp.x - aC.w ) ) );\n#endif\n  float t = ( uEye.z - uLift ) / max( 1e-3, uEye.z - at.z );\n  vec3 x = uEye + ( at - uEye ) * t;")
rep('src/arena/wounds/index.ts',"aAmp: [end, F.cool, 0, 0]","aAmp: [end, F.cool, F.first, 0]")
rep('src/arena/wounds/furrow.ts',"  near: 0.62, rise: 64,","  near: 0.62, rise: 64,\n  // (The Builder, 1:17 PM MT: the ground goes on tearing behind the head for as long as the beam burns: the bed deepening.) The share of its depth the cut has the frame the head passes; full when the beam goes out.\n  first: 0.4,")

# D. slabs lit from below by the beam.
rep('src/arena/wounds/stuff.ts',"export const now = { frame: { value: 0 }, dim: { value: 1 }, night: { value: 0 }, lava: { value: 0 }, burnt: { value: new THREE.Vector4(0, 0, 1, 0) }, burntAt: { value: 1e9 }, beam: { value: 0 } }","export const now = { frame: { value: 0 }, dim: { value: 1 }, night: { value: 0 }, lava: { value: 0 }, burnt: { value: new THREE.Vector4(0, 0, 1, 0) }, burntAt: { value: 1e9 }, beam: { value: 0 }, beamAt: { value: new THREE.Vector4(0, 0, 0, 0) }, beamWay: { value: new THREE.Vector4(1, 0, 100, 0) } }")
rep('src/arena/wounds/stuff.ts',"varying vec4 vLife;\nvoid main() {\n  vN = normalize( mat3( instanceMatrix ) * normal );","varying vec4 vLife;\nvarying vec3 vW;\nvoid main() {\n  vN = normalize( mat3( instanceMatrix ) * normal );")
rep('src/arena/wounds/stuff.ts',"  gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4( at, 1.0 );\n}\n`\nconst PIECE_FRAGMENT","  vW = ( instanceMatrix * vec4( at, 1.0 ) ).xyz;\n  gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4( at, 1.0 );\n}\n`\nconst PIECE_FRAGMENT")
rep('src/arena/wounds/stuff.ts',"uniform float uBeam;\nvarying vec3 vN;","uniform float uBeam;\nuniform vec4 uBeamAt;\nuniform vec4 uBeamWay;\nvarying vec3 vW;\nvarying vec3 vN;")
rep('src/arena/wounds/stuff.ts',"  col += base * vec3( 0.6, 0.8, 1.25 ) * uBeam * ( 0.4 + 0.6 * abs( n.z ) );","""  // (The Builder, 1:17 PM MT: lit from below by the beam, not by one flat light.) The light comes from the nearest place on the beam's axis (uBeamAt: where it leaves the hands, arena frame, and its length; uBeamWay: its heading and its radius):
  // strong on the faces that look at the beam, next to none on the faces that look away, falling off with the distance from the beam's skin.
  vec3 toAxis = vec3( uBeamAt.xy + uBeamWay.xy * clamp( dot( vW.xy - uBeamAt.xy, uBeamWay.xy ), 0.0, uBeamAt.w ), uBeamAt.z ) - vW;
  float off = length( toAxis );
  float facing = max( 0.0, dot( n, toAxis / max( 1.0, off ) ) );
  float reach = 1.0 / ( 1.0 + pow( max( 0.0, off - uBeamWay.z ) / 220.0, 2.0 ) );
  col += ( base * vec3( 0.75, 0.95, 1.4 ) * ( 0.1 + 2.6 * facing ) + vec3( 0.2, 0.3, 0.5 ) * facing * facing ) * uBeam * reach;""")
rep('src/arena/wounds/stuff.ts',"uLava: now.lava, uBeam: now.beam, uKey: { value: key } }, vertexShader: PIECE_VERTEX","uLava: now.lava, uBeam: now.beam, uBeamAt: now.beamAt, uBeamWay: now.beamWay, uKey: { value: key } }, vertexShader: PIECE_VERTEX")
rep('src/arena/wounds/index.ts',"    now.beam.value = finishBeamAt(Math.floor(f))?.strength ?? 0\n","    { const b = finishBeamAt(Math.floor(f)); now.beam.value = b?.strength ?? 0; if (b) { now.beamAt.value.set(b.x - PAGE.w / 2, PAGE.h / 2 - b.y, b.axis, b.head); now.beamWay.value.set(Math.cos(b.aim), -Math.sin(b.aim), b.radius, 0) } }\n")

# E. the stream: slabs lifting from the lips and drawn on along the beam into its body, for as long as it burns.
rep('src/arena/wounds/plan.ts',"pale: number; slab: number; glass?: boolean }","pale: number; slab: number; glass?: boolean; gone?: number }")
rep('src/arena/wounds/plan.ts',"  const z = l.size * l.flat * 0.5 + l.high * 4 * k * (1 - k)\n","  // (A piece that is gone at the end of its flight does not come down: it rises to its height and is taken there.)\n  const z = l.size * l.flat * 0.5 + l.high * (l.gone !== undefined ? 1 - (1 - k) ** 2 : 4 * k * (1 - k))\n")
rep('src/arena/wounds/index.ts',"raft.sweptL = raft.lumps.map((l, n) => Math.min(l.born < CUE.FIRE","raft.sweptL = raft.lumps.map((l, n) => Math.min(l.gone ?? Infinity, l.born < CUE.FIRE")
rep('src/arena/wounds/index.ts',"sc.set(l.size, l.size * (0.65 + 0.35 * l.pale), l.size * l.flat))\n          raft.stones!.setMatrixAt(n, m4)","sc.set(l.size, l.size * (0.65 + 0.35 * l.pale), l.size * l.flat).multiplyScalar(l.gone !== undefined ? Math.min(1, (l.gone - f) / FURROW.stream.fade) : 1))\n          raft.stones!.setMatrixAt(n, m4)")
rep('src/arena/wounds/index.ts',"import { FURROW, beamEnd, clearedAt, furrow, furrowBow, furrowBurstLumps, furrowBursts, furrowChunks, furrowGlass,","import { FURROW, beamEnd, clearedAt, furrow, furrowBow, furrowBurstLumps, furrowBursts, furrowChunks, furrowStream, furrowGlass,")
rep('src/arena/wounds/index.ts',"...furrowChunks(), ...furrowBurstLumps(), ...furrowSlag()]) rafts","...furrowChunks(), ...furrowStream(), ...furrowBurstLumps(), ...furrowSlag()]) rafts")
rep('src/arena/wounds/furrow.ts',"  first: 0.4,\n","""  first: 0.4,
  // (The same order: slabs lifting and streaming along the beam, lit from below by it, so that every lens that sees the beam's body sees ground going.)
  // The stream: every `every` frames `group` slabs lift from the lips of steps the head has passed and are drawn on along the beam, up into its body, and are gone in it; none comes to rest.
  // on: px along the beam; high: px they rise (inside the beam's body); air: seconds; reach: px past the button's round within which they lift; fade: the frames over which one is taken.
  stream: { every: 2, group: 3, size: [34, 86], on: [160, 520], high: [40, 120], air: [0.45, 0.9], reach: 900, fade: 10 },
""")
rep('src/arena/wounds/furrow.ts',"// Where along the furrow each of the boss's breaks bursts: spread from its start outward.","""// The stream (see FURROW.stream): one of each group from the stretch in front of the hands, the others from the stretch past the button's round.
export function furrowStream(): Lump[] {
  const T = FURROW.stream, out: Lump[] = []
  const end = beamEnd(), near = furrowNear(), far = furrowFar()
  if (!far.length) return out
  const edge = near.length ? near[near.length - 1]!.d : 0
  for (let f = CUE.FIRE + 2, j = 0; f <= end; f += T.every, j++) {
    for (let g = 0; g < T.group; g++) {
      const id = 5000 + j * 5 + g
      const close = g === 0 ? near.filter((s) => s.born <= f && s.open > 0.6) : []
      const cut = close.length ? close : far.filter((s) => s.born <= f && s.open > 0.6 && s.d < far[0]!.d + T.reach)
      if (!cut.length) continue
      const s = cut[Math.floor(h(id, 1) * cut.length)]!
      const air = span(T.air, h(id, 2)), gone = f + Math.ceil(air * 60)
      // Taken by the beam: only while it burns.
      if (gone > end) continue
      const side = awayAt(s, f) || awayAt(s, gone) || (h(id, 3) < 0.5 ? -1 : 1)
      // (In front of the hands a slab goes no farther than the edge of the button's round.)
      const on = close.length ? Math.min(span(T.on, h(id, 4)), Math.max(0, edge - s.d)) : span(T.on, h(id, 4))
      const size = span(T.size, h(id, 5) ** 1.3)
      const off = side * s.half * (0.85 + 0.4 * h(id, 6)), into = side * s.half * 0.55 * h(id, 7)
      const x0 = s.x + s.nx * off, y0 = s.y + s.ny * off
      const x = s.x + s.tx * on + s.nx * into, y = s.y + s.ty * on + s.ny * into
      const slab = slabOf(x + PAGE.w / 2, PAGE.h / 2 - y)
      if (slab < 0) continue
      let seen = false
      for (let k = 0; k <= 1.0001 && !seen; k += 0.125) {
        const px = x0 + (x - x0) * k + PAGE.w / 2, py = PAGE.h / 2 - (y0 + (y - y0) * k)
        seen = inFinishSight(px, py, size / 2, f, gone) || Math.hypot(px - KEEP.button.x, py - KEEP.button.y) < KEEP.clear + size / 2
      }
      if (seen) continue
      out.push({ hole: -1, born: f, x0, y0, x, y, size, flat: 0.2 + 0.2 * h(id, 8), air, high: span(T.high, h(id, 9)), spin: 2 + 6 * h(id, 10), turn: 6.283 * h(id, 11), pale: 0.5 + 0.5 * h(id, 12), slab, gone })
    }
  }
  return out
}

// Where along the furrow each of the boss's breaks bursts: spread from its start outward.""")
rep('src/arena/wounds/furrow.ts',"export function furrowDepthAt(px: number, py: number): { deep: number; from: number } {","// frame: the film frame asked for; the bed deepens from `first` of its depth as the head passes to its full depth as the beam goes out. Without one, the full depth.\nexport function furrowDepthAt(px: number, py: number, frame = Infinity): { deep: number; from: number } {")
rep('src/arena/wounds/furrow.ts',"  return { deep: best.deep * best.k * (drop[i]! + (drop[i + 1]! - drop[i]!) * k), from: best.born }","  const grown = frame < best.born ? 0 : FURROW.first + (1 - FURROW.first) * ease((frame - best.born) / Math.max(1, beamEnd() - best.born))\n  return { deep: best.deep * best.k * (drop[i]! + (drop[i + 1]! - drop[i]!) * k) * grown, from: best.born }")
rep('src/arena/wounds/furrow.ts',"const span = (r: readonly number[], u: number): number => r[0]! + (r[1]! - r[0]!) * u\n","const span = (r: readonly number[], u: number): number => r[0]! + (r[1]! - r[0]!) * u\nconst ease = (t: number): number => { const u = Math.max(0, Math.min(1, t)); return u * u * (3 - 2 * u) }\n")
print('ok')
