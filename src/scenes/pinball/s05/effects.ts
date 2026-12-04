// PINBALL SCENE, THE COMET, the effects layer. The effects are the effects builder's (kit/fx.ts); this cell calls them, at the levels and ages
// ../kit/s05-fx.ts gives for the frame. Each thing that breaks is its own call, so each is off alone by its switch (../kit/s05-shape.ts, Breaks).
// A call the kit has not built yet draws nothing and need not change when it is built.
import { since } from '../clock'
import type { Draw } from '../contract'
import * as kit from '../kit/fx'
import { FX, fx, type FxCall } from '../kit/s05-fx'
import { machine } from '../kit/s05-machine'
import { EV, FULL, type BallAt } from '../kit/s05-shape'
import { spanTake } from '../kit/s05-standin-take'

export const calls = (n: number): FxCall[] => fx(n, spanTake)
// The kit's place of a ball: x and y of its middle, z the height it rests at.
const placeOf = (b: BallAt): kit.Place => ({ x: b.x, y: b.y, z: b.z - 0.5 })
// The event he caught fire on, in sequence 3: the kit counts the age of his fire from it.
const LIT = 'houseKick'
// Named numbers of this cell.
const DARK = { left: 0.85 }

export const draw: Draw = (a, out) => {
  const n = a.n
  const list = calls(n)
  const level = (name: string): number => list.find((c) => c.name === name)?.level ?? 0
  const age = (name: string): number => list.find((c) => c.name === name)?.age ?? -1
  const b = spanTake.ballAt(n)
  const ball = placeOf(b)
  const was = (back: number): kit.Place => placeOf(spanTake.ballAt(n - back))
  const m = machine(n, spanTake)
  // The lamps first (they change what the table drew), then what burns and breaks.
  // The dark is whole until the coil's smash; each bank that bursts on takes a third of what is left of it away (DARK.left of the whole while a board is still out).
  const lit = (m.lamps.corporate + m.lamps.office + m.lamps.street) / 3
  if (level(FX.dark) > 0 && lit < 1 && !m.paying) kit.dark(out, { level: lit > 0 ? DARK.left * (1 - lit) : 1 })
  kit.lamps(out, { banks: [1, 1, 1], flash: [m.burst.corporate, m.burst.office, m.burst.street] })
  const fire = level(FX.comet)
  if (fire > 0) {
    kit.comet(out, { n, ball, was, lit: since(n, LIT), air: b.st === 'air' ? n - spanTake.frameOf(EV.smash) : 0, level: fire })
    kit.crown(out, { n, ball, was, k: Math.min(1, b.speed / FULL) })
  }
  if (level(FX.glassBurst) > 0) kit.shards(out, { id: 0, at: ball, way: { x: b.vx, y: b.vy, z: b.vz }, age: age(FX.glassBurst) })
  if (level(FX.jetFlare) > 0) kit.jet(out, { n, ball, was, age: age(FX.jetFlare), frames: spanTake.frameOf(EV.torn) - spanTake.frameOf(EV.blow) })
  if (level(FX.doorWreck) > 0) kit.shards(out, { id: 1, at: ball, way: { x: 0, y: -1, z: 1 }, age: age(FX.doorWreck) })
  const gold = list.find((c) => c.name === FX.goldFlood)
  if (gold?.at) kit.goldFlood(out, { from: { x: gold.at[0] - 1, y: gold.at[1], w: 2, h: 0.1, z: gold.at[2] }, k: gold.level })
  if (level(FX.glow) > 0) kit.glassRing(out, { ball, k: level(FX.glow) })
  if (level(FX.coins) > 0) kit.coins(out, { id: 0, at: { x: ball.x, y: ball.y, z: ball.z }, age: age(FX.coins) })
  if (level(FX.works) > 0) for (const id of [0, 1, 2]) kit.fireworks(out, { id, at: { x: 6 + id * 4, y: spanTake.ballAt(spanTake.frameOf(EV.blow)).y + id }, age: age(FX.works) - id * 8, colour: id })
}
