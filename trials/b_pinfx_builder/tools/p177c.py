L='clean/src/table/real/lights/pinfx.ts'
s=open(L).read()
def rep(src,old,new,cnt=1):
    assert src.count(old)==cnt,(src.count(old),old[:80])
    return src.replace(old,new)
# hoist the picture's frame
s=rep(s,"    const seenFrom = ball === 0 && held > 0 && level > 0 ? ctx.byId.get('fx.hero') : undefined\n","    const seenFrom = ball === 0 && held > 0 && level > 0 ? ctx.byId.get('fx.hero') : undefined\n    // The picture's up and right at the ball, the crown's lean and the ball's own speed, for the sparks of the stand.\n    let pic: number[] | null = null\n")
old="""        const lean = Math.max(-CALM.crownLean, Math.min(CALM.crownLean, Math.atan2(bx * rx + by * ry + bz * rz, 1 + bx * ux + by * uy + bz * uz)))
        put(1, path[0]!, path[1]!, path[2]!, 0, 0, 0, 2.5 * BALL, Math.min(1, went / CALM.rimSpeed), 0.31, 17, level * held, 0, lean, 0)
        put(7, path[0]!, path[1]!, path[2]!, 0, 0, 0, 2.5 * BALL, Math.min(1, went / CALM.rimSpeed), 0.31, 17, level * held, 1, lean, 0)
"""
new="""        // A ball that only stirs (under the first number of crownGo, balls a second) leans nothing, so a ball that rocks at the bat does not throw its fire from side to side; from the second on the lean is whole.
        const go = Math.max(0, Math.min(1, (went - CALM.crownGo[0]!) / (CALM.crownGo[1]! - CALM.crownGo[0]!))) * CALM.rimBack
        const lean = Math.max(-CALM.crownLean, Math.min(CALM.crownLean, Math.atan2((B[0] - P[0]) / bl * rx * go + (B[1] - P[1]) / bl * ry * go + (B[2] - P[2]) / bl * rz * go, 1 + ((B[0] - P[0]) / bl * ux + (B[1] - P[1]) / bl * uy + (B[2] - P[2]) / bl * uz) * go)))
        const swift = Math.max(0, Math.min(1, (went - CALM.crownGo[2]!) / (CALM.crownGo[3]! - CALM.crownGo[2]!)))
        pic = [ux, uy, uz, rx, ry, rz, lean, (P[0] - B[0]) * TRACK.hz / 3, (P[1] - B[1]) * TRACK.hz / 3, (P[2] - B[2]) * TRACK.hz / 3]
        put(1, path[0]!, path[1]!, path[2]!, 0, 0, 0, 2.5 * BALL, Math.min(1, went / CALM.rimSpeed), 0.31, 17, level * held, 0, lean, swift)
        put(7, path[0]!, path[1]!, path[2]!, 0, 0, 0, 2.5 * BALL, Math.min(1, went / CALM.rimSpeed), 0.31, 17, level * held, 1, lean, swift)
"""
s=rep(s,old,new)
# embers born back on the path: none once the stand's fire is on
s=rep(s,"      if (held > 0 && age > rest && chance(key, 40) < held) continue\n","      if (held > 0 && age > rest && chance(key, 40) < Math.min(1, held * 8)) continue\n")
# sparks
i=s.index("    // The sparks of the stand: handfuls thrown up from the top of the ball, each handful one way, falling and dying.")
j=s.index("    // The heat round it, and the true light it throws on the table.")
new="""    // The sparks of the stand leave the tips of the crown's flames: a handful from one tip, two handfuls in three from a tall flame, each spark rising on its own curving path, slowing and dying. None is born beside the fire. A ball that moves leaves them a little behind and draws each out along the way it came.
    if (held > 0 && level > 0 && pic) {
      const K = CALM.spark
      const R = BALL / 2
      for (let c = 0; c < K.clusters; c++) {
        const life = K.life * (0.7 + 0.6 * chance(c, 271))
        const u = time / life + chance(c, 272)
        const cyc = Math.floor(u)
        const key = c + cyc * 131
        const born = (u - cyc) * life
        const from = c % 3 < 2 ? K.tips : K.low
        const seat = CALM.crown[from[Math.floor(chance(key, 281) * from.length) % from.length]!]!
        const ln = pic[6]! * CALM.crownShare[0]! + seat[1]! + CALM.crownOut * seat[0]!
        const px = Math.sin(seat[0]!) * 0.96 + Math.sin(ln) * seat[2]! * K.tipAt
        const py = Math.cos(seat[0]!) * 0.96 + Math.cos(ln) * seat[2]! * K.tipAt
        const room = Math.max(0.2, K.reach - Math.hypot(px, py)) * R
        for (let j = 0; j < K.each; j++) {
          const age = born - j * K.apart
          if (age < 0 || age > since) continue
          const kk = key * 7 + j
          const th0 = ln + (chance(kk, 274) - 0.5) * 2 * K.fan
          const curl = (chance(kk, 282) - 0.5) * 2 * K.curl
          const sp = Math.min(span(K.speed, chance(kk, 276)) * BALL, room / (0.5 * life))
          const dist = sp * (age - 0.5 * age * age / life)
          const tm = th0 + curl * age * 0.5
          const th = th0 + curl * age
          const qx = px * R + Math.sin(tm) * dist
          const qy = py * R + Math.cos(tm) * dist
          const v = sp * (1 - age / life) * K.long
          const lx = Math.sin(th) * v
          const ly = Math.cos(th) * v
          const lag = Math.min(age, K.drag[0]!) * K.drag[1]!
          put(2, path[0]! + pic[3]! * qx + pic[0]! * qy - pic[7]! * lag, path[1]! + pic[4]! * qx + pic[1]! * qy - pic[8]! * lag, path[2]! + pic[5]! * qx + pic[2]! * qy - pic[9]! * lag, pic[3]! * lx + pic[0]! * ly - pic[7]! * K.streak, pic[4]! * lx + pic[1]! * ly - pic[8]! * K.streak, pic[5]! * lx + pic[2]! * ly - pic[9]! * K.streak, K.wide * BALL * (0.5 + chance(kk, 277)), age / life, chance(kk, 278), 2, level * held, 0, 0)
        }
      }
    }
"""
s=s[:i]+new+s[j:]
open(L,'w').write(s); print('ok')
