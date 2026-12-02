import { config, stepHz } from '../../config'

// The film's shutter and the arrow. `on`: 1 puts a change the arrow makes at once (its length at a blow, the end of a tumble) on a step the open shutter does not see, 0 leaves it on its own step.
export const SHUT = { on: 1 }

// The arrow's turn at a blow, in the film. `most`: the most it turns in one film frame, in radians, so that a blow's turn is spread over as many frames as it needs; 0 leaves the turn at once on the step of the blow.
export const SPREAD = { most: 0.7854 }

const per = (): number => Math.round(stepHz / config.film.fps)

// How many steps a change waits at a second of the scene's film, so that the sweep the film draws between two steps falls where the shutter is closed: none when it falls there already.
export const shutWait = (time: number): number => {
  const open = Math.ceil((per() * config.film.shutterDegrees) / 360)
  const j = ((Math.round(time * stepHz) % per()) + per()) % per()
  return SHUT.on === 1 && j < open ? open - j : 0
}

// A blow's turn laid out over the steps to come: steps done, steps in all, the angle it starts from, the angle it ends at (the blow's own, on the nearest whole turn to the start), the film second the arrow's length is pressed, that length, and the blow's own angle.
export const spreadFrom = (from: number, turn: number, time: number, press: number): number[] => {
  const to = turn - 6.283185307179586 * Math.round((turn - from) / 6.283185307179586)
  const steps = Math.max(1, Math.ceil((Math.abs(to - from) / SPREAD.most) * per() - 1e-9))
  return [0, steps, from, to, time + shutWait(time) / stepHz, press, turn]
}

// The arrow's aim taken up and let go, in the film: the angle of the next step on the way from `from` to `want` on its nearest whole turn, no faster than `SPREAD.most` a film frame, so that an aim that starts or ends inside a shot turns the arrow over frames and not at once. At a cut the aim is set at once on the step before it, which the shutter does not see.
export const aimStep = (from: number, want: number): number => {
  const to = want - 6.283185307179586 * Math.round((want - from) / 6.283185307179586)
  const most = SPREAD.most / per()
  return from + Math.max(-most, Math.min(most, to - from))
}
