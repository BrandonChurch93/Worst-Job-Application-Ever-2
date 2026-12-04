import { bodyAt } from '../../../cursor/stand/rig'
import { heroFinish } from '../../../cursor/fight/finish'
import { beat } from '../../../cursor/fight/plain'
import { since } from '../clock'
import type { At, Draw, Where } from '../contract'
import { heroCrater, heroPalms, heroPosed, heroShape } from '../kit/hero'

const pose = (a: At) => heroFinish(beat(a.bar, a.beat))

export const draw: Draw = (a, out) => {
  heroCrater(since(a.n, '23.3+'), out)
  heroShape(pose(a), { wear: 3 }, out)
}

export const spot: Where = (a) => bodyAt(heroPosed(pose(a)))

export const palms: Where = (a) => heroPalms(pose(a))
