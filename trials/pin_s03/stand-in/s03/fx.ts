// PINBALL SCENE, sequence 3 FIRED, the effects layer, by pin_s03: which effect of the kit is called on which frame, and how far. The effects are the
// effects helper's; this file says which, when and with what. A plain function of n; no memory. Everything of the world (steam, fire, embers, the
// scorch) is handed the take's true seconds, so it slows with the film; the pointer's ring and the click's ring of light are his and run on n.
import { ballAt, rateAt, timeAt } from '../take'
import { at, since, within } from './cues'
import { FLIPPER_ID, wakeAt } from './hero'

export const FX = {
  steamClear: 6, // frames the steam takes to clear after the kick
  clickRing: 12, // frames the click's ring of light takes to run out over the glass: done before the next sequence
  shake: 6 // frames a thump shakes the lens (for the lens builder: the shake rides on the two thumps only)
}
// The four things of the scene that break or burn can each be switched off alone (order 679, point 5). Sequence 3 has none of the four: the sign
// You're Fired does not burn here (it catches fire in shot 4.3); the fire of this sequence is on the ball.
export interface FxCalls {
  steam: { level: number; seconds: number } // from the firehouse's eaves, rising through the hold, cleared at the kick
  fire: { on: boolean; seconds: number; lean: [number, number]; speed: number } // the burning ball: true seconds since it caught, the way the flames lean (against his way), his speed
  scorch: { on: boolean; from: number } // the scorch trail on the floor: drawn along his path from the frame `from`
  embers: { on: boolean; seconds: number } // embers off him in shots 3.2 and 3.3; they hang as the film slows
  rate: number // the film's rate: 1, down to a tenth in the one slow motion
  ring: { id: string; level: number } // the pointer's ring round the flipper: the orange outline of the active Email field, 0 to 1
  clickRing: { on: boolean; k: number; from: [number, number, number] } // the ring of light over the glass from his tip: k 0 to 1 as it runs out
  shake: number // 0 to 1, for the lens: on the two thumps only
}
const fall = (age: number, over: number): number => (age < 0 ? 0 : Math.max(0, 1 - age / over))
/** The effects called on frame n of the scene. */
export function fxAt(n: number): FxCalls {
  const b = ballAt(n), kick = at('kick'), click = at('click')
  const lit = n >= kick, held = within(n, 'slam', 'kick')
  const c = ballAt(click)
  return {
    steam: { level: held ? (since(n, 'slam') + 1) / (kick - at('slam')) : fall(since(n, 'kick'), FX.steamClear), seconds: Math.max(0, timeAt(n) - timeAt(at('slam'))) },
    fire: { on: lit, seconds: lit ? timeAt(n) - timeAt(kick) : 0, lean: b.speed > 0 ? [-b.vx / b.speed, -b.vy / b.speed] : [0, 0], speed: b.speed },
    scorch: { on: lit, from: kick },
    embers: { on: n >= at('sling'), seconds: Math.max(0, timeAt(n) - timeAt(at('sling'))) },
    rate: rateAt(n),
    ring: { id: FLIPPER_ID, level: n < click ? wakeAt(n) : fall(since(n, 'click'), FX.clickRing) },
    clickRing: { on: n >= click && n < click + FX.clickRing, k: Math.min(1, Math.max(0, (n - click) / FX.clickRing)), from: [c.x, c.y, c.z] },
    shake: held ? Math.max(fall(since(n, 'thump1'), FX.shake), fall(since(n, 'thump2'), FX.shake)) : 0
  }
}
