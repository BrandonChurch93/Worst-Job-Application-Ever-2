// scratch, unread, drawn in part only: would replace src/scenes/pinball/kit/s05-fx.ts (md5 cd86cda81339df7bc739a8aa6a828d1d); under this line the trial as it stands in work
// Sequence 5, THE COMET: which effects of the kit are called at each frame, how strongly, and how old each is. A plain function of n; it keeps nothing.
// The effects are the effects helper's to draw; these are the calls. The names in FX are this sequence's own until the kit's stand; then only that table changes.
import { SCENE_BREAKS, EV, FULL, between, clamp01, pulse, ramp, type Breaks, type P3, type Take } from './s05-shape'
import { has } from '../clock'
import { DOOR } from './s05-hero'

export const FX = {
  comet: 'comet',             // his fire in its largest state, with the crown on the rim and the white point
  wireWhite: 'wire-white',    // the wires gone white behind him
  glassBurst: 'glass-burst',  // the coil's glass lip bursting (switch: coilLip)
  tail: 'comet-tail',         // the tail in the air; streams back up the frame in the dive
  wake: 'paper-wake',         // paper lifting over the Office in his wake; the coffee shivering in the cups
  jetFlare: 'jet-flare',      // the jet flaring against the revolving door while it resists
  doorWreck: 'door-wreck',    // coins and glass from the door (switch: revolvingDoor)
  goldFlood: 'gold-flood',    // gold light flooding out of the lobby
  glow: 'glow-run',           // his glow running up through the building and into the tube
  coins: 'coin-burst',        // coins from the windows floor by floor, the fountain from the roof
  works: 'fireworks',         // the riot fireworks, tried over the pay-out
  chase: 'tube-chase',        // coins and smoke chasing him in the tube
  strip: 'fire-strip',        // the fire stripping off him in the tube's wind
  dark: 'dark'                // the dark that hides the room and each board until its lamps burst on
} as const

// Named numbers, in frames.
export const F = {
  // The wires glow white behind him and cool over this long after he has left them.
  cool: 18,
  // Glass from the lip is in the air this long.
  shards: 30,
  // The wake over the Office lives this long after he has passed its near edge.
  wake: 48,
  // Coins and glass from the door are in the air this long.
  wreck: 45,
  // The gold comes up to full in this long and stands until the cut to the wide view takes it over.
  flood: 6,
  // The fountain from the roof plays to the end of the shot; it comes up in this long.
  fountain: 10,
  // In the tube the fire is off him this long before the cut to the white page (ruling R3 c), and the last smoke is gone with it.
  bare: 6,
  // His fire itself holds full in the tube until this many frames before the cut and falls evenly over them to none on the span's last frame (the
  // director's ruling of 6:29 AM MT Dec 4, the effects kit's curve): it does not go in one frame.
  hold: 4
}

export interface FxCall { name: string; level: number; age: number; at?: P3 }

export function fx(n: number, take: Take, breaks: Breaks = SCENE_BREAKS): FxCall[] {
  const f = (name: string): number => take.frameOf(name)
  const b = take.ballAt(n)
  const at: P3 = [b.x, b.y, b.z]
  const out: FxCall[] = []
  const call = (name: string, level: number, since: number, where?: P3): void => {
    if (level > 0) out.push(where ? { name, level, age: n - since, at: where } : { name, level, age: n - since })
  }
  if (n >= f(EV.cutPage)) return out
  // The flight is through the air, or, if the director takes the plan's fallback, up a glass lift tube: the take says which by what carries him, and the events keep their names.
  const inAir = b.st === 'air'
  // On the way on which the door bats him back out he is never inside: his fire is his own the whole way to the pipe.
  const slung = has(EV.sling) || has(EV.meet)
  const inside = !slung && n >= f(EV.window) && n < f(EV.roof)
  const riding = n >= f(EV.cutRide)
  // His fire: the largest of the scene, following his speed, never under eight tenths. It does not go out as he passes HQ's doorway (ruling T47, point 5);
  // while he climbs the tower he is a glow; thrown out of the roof he burns again; it is stripped off him in the tube.
  const strip = riding ? between(n, f(EV.cutRide), f(EV.cutPage) - F.bare) : 0
  if (!inside) call(FX.comet, riding ? 1 - between(n, f(EV.cutPage) - F.hold, f(EV.cutPage) - 1) : Math.max(0.8, clamp01(b.speed / FULL)), f(EV.click3), at)
  // The wire and the coil are out of this span (ruling T60, point 1): no wire glows and no lip bursts.
  if (inAir) call(FX.tail, 1, f(!slung && n >= f(EV.roof) ? EV.roof : EV.throw), at)
  call(FX.wake, n >= f(EV.office) ? pulse(n, f(EV.office), F.wake) : 0, f(EV.office))
  call(FX.jetFlare, !slung && n >= f(EV.blow) && n < f(EV.torn) ? 1 : 0, f(EV.blow), at)
  if (breaks.revolvingDoor) call(FX.doorWreck, n >= f(EV.torn) ? pulse(n, f(EV.torn), F.wreck) : 0, f(EV.torn))
  call(FX.goldFlood, n < f(EV.cutRide) ? ramp(n, f(EV.doorsIn), F.flood) : 0, f(EV.doorsIn), DOOR)
  if (inside) call(FX.glow, 1, f(EV.doorsIn), at)
  call(FX.coins, n < f(EV.cutRide) ? Math.max(between(n, f(EV.window), f(EV.roof)) > 0 ? 0.6 : 0, ramp(n, f(EV.roof), F.fountain)) : 0, f(EV.window))
  call(FX.works, n >= f(EV.window) && n < f(EV.cutRide) ? 1 : 0, f(EV.window))
  if (riding) {
    call(FX.chase, 1 - between(n, f(EV.cutPage) - F.bare * 2, f(EV.cutPage) - F.bare), f(EV.cutRide), at)
    call(FX.strip, strip < 1 ? Math.sin(strip * Math.PI) : 0, f(EV.cutRide), at)
  }
  // The dark: whole until the pay-out lights every lamp; gone in the tube.
  call(FX.dark, n < f(EV.window) ? 1 : 0, f(EV.in))
  return out
}
