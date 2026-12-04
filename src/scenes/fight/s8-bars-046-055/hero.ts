import { bodyAt, toPage } from '../../../cursor/stand/rig'
import { heroFinish } from '../../../cursor/fight/finish'
import { beat } from '../../../cursor/fight/plain'
import { since } from '../clock'
import type { At, Draw, Where } from '../contract'
import { heroCrater, heroPalms, heroPosed, heroShape } from '../kit/hero'

const BREATH = { frames: 12.5, still: 0.5, hip: 4, hands: 3 }
const breath = (a: At): number => { const u = (a.frames - 1 - a.local - BREATH.still) / BREATH.frames; return u <= 0 || u >= 1 ? 0 : Math.sin(Math.PI * u) }
const pose = (a: At) => {
  const p = heroFinish(beat(a.bar, a.beat)), k = breath(a)
  const up = (h: readonly [number, number, number]): [number, number, number] => [h[0], h[1] + (BREATH.hip + BREATH.hands) * k, h[2]]
  return k === 0 ? p : { ...p, hip: [p.hip[0], p.hip[1] + BREATH.hip * k] as [number, number], hands: [up(p.hands[0]), up(p.hands[1])] as [[number, number, number], [number, number, number]] }
}

const lit = (a: At): number => 1 - Math.min(1, Math.max(0, (beat(a.bar, a.beat) - beat(55, 3.2)) / (beat(55, 4) - beat(55, 3.2))))

const lamp = (a: At): number => { const t = Math.min(1, Math.max(0, (beat(a.bar, a.beat) - beat(54, 1)) / (beat(54, 2) - beat(54, 1)))); return t * t * (3 - 2 * t) }

const HANGS = { from: beat(54, 3), low: beat(54, 3.8), back: beat(55, 1), whole: beat(55, 2), share: 0.5 }
const eased = (b: number, from: number, to: number): number => { const t = Math.min(1, Math.max(0, (b - from) / (to - from))); return t * t * (3 - 2 * t) }
const own = (a: At): number => { const b = beat(a.bar, a.beat); return 1 - (1 - HANGS.share) * eased(b, HANGS.from, HANGS.low) * (1 - eased(b, HANGS.back, HANGS.whole)) }

export const draw: Draw = (a, out) => {
  heroCrater(since(a.n, '23.3+'), out)
  heroShape(pose(a), { wear: 3, edge: lit(a), rim: lit(a), lamp: lamp(a), ownShare: own(a) }, out)
}

export const spot: Where = (a) => bodyAt(heroPosed(pose(a)))

export const palms: Where = (a) => heroPalms(pose(a))

export const fist: Where = (a) => {
  const p = heroPosed(pose(a))
  const h = p.hands[1]
  return toPage(p, h[0], h[1], h[2])
}
