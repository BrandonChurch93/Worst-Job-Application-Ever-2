// Sequence 5, THE COMET: what the table does at each frame. A plain function of n; it keeps nothing.
// Every behaviour named here is the pinball builder's to draw; this file says which, when and how far, read off the take by name.
import { SCENE_BREAKS, EV, between, pulse, ramp, smooth, type Breaks, type Take } from './s05-shape'

// Named numbers, in frames of the scene's clock.
export const M = {
  // A lamp bank bursts on: brighter than lit for this long, then lit.
  burst: 8,
  // The wire's end springs up at the smash and rings down: frames of one swing, frames until it is still.
  swing: 7, still: 36,
  // The broken lip's glass is in the air this long.
  shards: 30,
  // The lamp over the door goes from red to gold in this long.
  gold: 3,
  // HQ's doors are blown from shut to flat open in this long, ending on `hq.doors.in`.
  blown: 5,
  // The torn door is in the air this long.
  flung: 40,
  // Every lamp strobes from the first window on: frames of one flash. Not 6: pictures six frames apart must differ (T29 point 6).
  strobe: 5
}

export interface MachineAt {
  // Lamp banks by board: 0 dark, 1 lit; `burst` is the flash over that on the bank's first frames, 1 falling to 0.
  lamps: { street: number; office: number; corporate: number }
  burst: { street: number; office: number; corporate: number }
  // The two lamps the blackout left on: the plate Unemployment Office, and the lamp over HQ's door (red, `gold` 0 to 1 from the blow).
  plate: number
  doorLamp: { lit: number; gold: number }
  // The sign You're Fired, burning since sequence 4 (its own switch).
  firedSign: boolean
  // The coil's glass lip: whole until the smash; `shards` 1 to 0 while its glass is in the air. With the switch off it stays whole.
  coilLip: { broken: boolean; shards: number }
  // The wire's end: how far it stands sprung up, 1 at the first swing's top, ringing down to 0; with its sign, so it swings through.
  wireEnd: number
  // The revolving door: the angle it has turned (the take's track); torn off its post from `door.torn`; `flung` 0 to 1, how far its flight has gone. With the switch off it only whirls.
  revolving: { turned: number; torn: boolean; flung: number }
  // HQ's own doors: 0 shut, 1 flat open; `blown` says they were blown in, not swung. With the switch off they swing open and stand whole.
  hqDoors: { open: number; blown: boolean }
  // HQ's windows: the share of floors lit, from the street to the roof.
  windows: number
  // The pay-out: every lamp strobing (the flash's level, 0 or 1) from the first window on. The score on the displays stays as it is today (ruling T23: no reels).
  paying: boolean
  strobe: number
  // From the cut to the white page on, today's own frames are played (ruling R3).
  today: boolean
}

export function machine(n: number, take: Take, breaks: Breaks = SCENE_BREAKS): MachineAt {
  const f = (name: string): number => take.frameOf(name)
  const bank = (at: number): number => (n >= at ? 1 : 0)
  const smashed = n >= f(EV.smash)
  const since = n - f(EV.smash)
  const ring = smashed && since < M.still ? Math.sin((since / M.swing) * Math.PI) * (1 - since / M.still) ** 2 : 0
  const paying = n >= f(EV.window)
  return {
    lamps: { street: bank(f(EV.smash)), office: bank(f(EV.office)), corporate: bank(f(EV.corporate)) },
    burst: { street: pulse(n, f(EV.smash), M.burst), office: pulse(n, f(EV.office), M.burst), corporate: pulse(n, f(EV.corporate), M.burst) },
    plate: 1,
    doorLamp: { lit: 1, gold: ramp(n, f(EV.blow), M.gold) },
    firedSign: breaks.firedSign,
    coilLip: { broken: breaks.coilLip && smashed, shards: breaks.coilLip ? pulse(n, f(EV.smash), M.shards) : 0 },
    wireEnd: ring,
    revolving: { turned: take.trackAt('door', n), torn: breaks.revolvingDoor && n >= f(EV.torn), flung: breaks.revolvingDoor ? ramp(n, f(EV.torn), M.flung) : 0 },
    hqDoors: { open: smooth(between(n, f(EV.doorsIn) - M.blown, f(EV.doorsIn))), blown: breaks.hqDoors },
    windows: between(n, f(EV.window), f(EV.roof)),
    strobe: paying && Math.floor((n - f(EV.window)) / (M.strobe / 2)) % 2 === 0 ? 1 : 0,
    paying,
    today: n >= f(EV.cutPage)
  }
}
