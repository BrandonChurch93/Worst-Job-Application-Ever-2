import { bodyAt } from '../../../cursor/stand/rig'
import { heroHush, hushFist } from '../../../cursor/fight/hush'
import { beat } from '../../../cursor/fight/plain'
import { since } from '../clock'
import type { At, Draw, Where } from '../contract'
import { heroCrater, heroPalms, heroPosed, heroShape } from '../kit/hero'

const pose = (a: At) => heroHush(beat(a.bar, a.beat))

export const draw: Draw = (a, out) => {
  heroCrater(since(a.n, '23.3+'), out)
  heroShape(pose(a), { wear: 3, fist: hushFist(beat(a.bar, a.beat)) }, out)
}

export const spot: Where = (a) => bodyAt(heroPosed(pose(a)))

export const palms: Where = (a) => heroPalms(pose(a))
