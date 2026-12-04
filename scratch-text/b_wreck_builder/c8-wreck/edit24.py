def rep(p,a,b,n=1):
    s=open(p).read(); assert s.count(a)==n,(a[:80],s.count(a)); open(p,'w').write(s.replace(a,b))
F='src/arena/wounds/furrow.ts'; S='src/arena/wounds/stuff.ts'; I='src/arena/wounds/index.ts'
# 1. the wedge
rep(F,"  near: 0.62, rise: 64,\n","""  near: 0.62, rise: 64,
  // (The Builder, 2:09 and 2:45 PM MT: from above ONE channel from the arrow's place to the button; the pit before the button read as a bowl, wider than long.)
  // Before the button the cut is a wedge, as the scorch of the approved picture is: this share of the beam's width where it begins at the hands, this share where it ends before the ground he kneels on.
  wedge: [0.3, 0.6],
  // (The Builder, 2:09 PM MT: pieces thrown up and back along the beam.) Grit: `each` small bits a frame from the stretch in front of the hands, off the lip away from the lens, up over the beam and on along it;
  // each is taken in the air, none comes to rest, none flies while a lens stands behind the arrow. size, px; on: px along the beam; out: px beyond the lip; high: px; air: seconds.
  grit: { each: 4, size: [5, 17], on: [20, 150], out: [6, 110], high: [70, 270], air: [0.3, 0.75] },
""")
rep(F,"""      r.open = Math.sqrt(Math.min(1, into / FURROW.rise)) * Math.sqrt(Math.min(1, off / FURROW.end))
""","""      r.open = Math.sqrt(Math.min(1, into / FURROW.rise)) * Math.sqrt(Math.min(1, off / FURROW.end))
      r.half *= span(FURROW.wedge, ease(into / Math.max(1, hit - KEEP.clear - from)))
""")
# 2. rim slabs may stand a little back from a lip (the lips lie nearer the walk now)
rep(F,"""        for (const part of [1, 0.75, 0.5]) {
          const tip = span(R.tip, h(id, 2)), high = span(R.high, h(id, 3)) * part * Math.min(1, s.open * s.open + 0.2)
          const long = Math.max(24, high / Math.sin(tip)), far = lip + long * Math.cos(tip), across = span(R.wide, h(id, 4)) * part
""","""        // (Tried on the lip first, then a little back from it: the heaved floor beside the cut.)
        place: for (const back of R.back) for (const part of [1, 0.75, 0.5]) {
          const tip = span(R.tip, h(id, 2)), high = span(R.high, h(id, 3)) * part * Math.min(1, s.open * s.open + 0.2)
          const long = Math.max(24, high / Math.sin(tip)), far = lip + back + long * Math.cos(tip), across = span(R.wide, h(id, 4)) * part
""")
rep(F,"""seed: 900 + id })
          break
        }
        continue
""","""seed: 900 + id })
          break place
        }
        continue
""")
rep(F,"rim: { high: [30, 60], tip: [0.5, 0.95], wide: [44, 80], under: 6 },","rim: { high: [30, 60], tip: [0.5, 0.95], wide: [44, 80], under: 6, back: [0, 22, 44] },")
# 3. the grit
rep(F,"""// Where along the furrow each of the boss's breaks bursts: spread from its start outward.
""","""// Does a lens stand behind the arrow at this frame (on the hands' side of the beam's root, looking along the beam)? There nothing new of the wreck may cover the hands, the ball of light or the arrow (the Builder, 1:28 PM MT, limit c).
export function lensBehind(frame: number): boolean {
  const lens = lowLensAt(frame), b = finishBeamAt(CUE.FIRE + 12) ?? finishBeamAt(CUE.FIRE)
  if (!lens || !b) return false
  return (lens.x - b.x) * Math.cos(b.aim) + (lens.y - b.y) * Math.sin(b.aim) < 0
}
// The grit (see FURROW.grit).
export function furrowGrit(): Lump[] {
  const G = FURROW.grit, out: Lump[] = []
  const end = beamEnd(), near = furrowNear()
  if (!near.length) return out
  const edge = near[near.length - 1]!.d
  for (let f = CUE.FIRE + 2, j = 0; f <= end; f++, j++) {
    const cut = near.filter((s) => s.born <= f && s.open > 0.6)
    if (!cut.length) continue
    for (let g = 0; g < G.each; g++) {
      const id = 9000 + j * 8 + g
      const s = cut[Math.floor(h(id, 1) * cut.length)]!
      const air = span(G.air, h(id, 2)), gone = f + Math.ceil(air * 60)
      if (gone > end) continue
      let back = false
      for (let q = f; q <= gone && !back; q += 3) back = lensBehind(q)
      if (back) continue
      const side = awayAt(s, f) || awayAt(s, gone) || -1
      const size = span(G.size, h(id, 3) ** 2)
      const on = Math.min(span(G.on, h(id, 4)), Math.max(0, edge - s.d - size))
      const lip = s.half * FURROW.shoulder * s.open
      const x0 = s.x + side * s.nx * lip * (0.6 + 0.5 * h(id, 5)), y0 = s.y + side * s.ny * lip * (0.6 + 0.5 * h(id, 5))
      const far = lip + span(G.out, h(id, 6))
      const x = s.x + side * s.nx * far + s.tx * on, y = s.y + side * s.ny * far + s.ty * on
      const slab = slabOf(x + PAGE.w / 2, PAGE.h / 2 - y)
      if (slab < 0) continue
      let seen = false
      for (let k = 0; k <= 1.0001 && !seen; k += 0.25) {
        const px = x0 + (x - x0) * k + PAGE.w / 2, py = PAGE.h / 2 - (y0 + (y - y0) * k)
        seen = inFinishSight(px, py, size / 2, f, gone) || byFinish(px, py, size / 2) || Math.hypot(px - KEEP.button.x, py - KEEP.button.y) < KEEP.clear + size / 2
      }
      if (seen) continue
      out.push({ hole: -1, born: f, x0, y0, x, y, size, flat: 0.45 + 0.45 * h(id, 8), air, high: span(G.high, h(id, 9)), spin: 6 + 14 * h(id, 10), turn: 6.283 * h(id, 11), pale: 0.6 + 0.4 * h(id, 12), slab, gone })
    }
  }
  return out
}

// Where along the furrow each of the boss's breaks bursts: spread from its start outward.
""")
rep(I,"...furrowStream(), ...furrowBurstLumps(), ...furrowSlag()]) rafts[l.slab]!.lumps.push(l)","...furrowStream(), ...furrowGrit(), ...furrowBurstLumps(), ...furrowSlag()]) rafts[l.slab]!.lumps.push(l)")
rep(I,"furrowChunks, furrowStream, furrowGlass,","furrowChunks, furrowStream, furrowGrit, furrowGlass,")
# 4. the lips lit by the beam while it burns
rep(S,"""  vec3 lipCol = vec3( 0.52, 0.5, 0.47 );
""","""  // (The Builder, 2:09 PM MT: a bright torn edge on the lips.) While the beam burns the broken edge of the floor takes its light: blue-white, on both lips.
  vec3 lipCol = vec3( 0.52, 0.5, 0.47 ) + vec3( 0.5, 0.68, 1.05 ) * uBeam;
""")
_s=open(S).read(); _a="uniform vec4 uBlast;\nuniform vec3 uBlastK;\nfloat wQuench( vec2 p, float born ) {"; assert _s.count(_a)==2; open(S,'w').write(_s.replace(_a,"uniform float uBeam;\n"+_a,1))
rep(S,"uFrame: now.frame, uDim: now.dim, uNight: now.night, uBlast: now.blast, uBlastK: now.blastK },\n    vertexShader: HOLE_VERTEX","uFrame: now.frame, uDim: now.dim, uNight: now.night, uBlast: now.blast, uBlastK: now.blastK, uBeam: now.beam },\n    vertexShader: HOLE_VERTEX")
