// A kept cue that is not laid on its event. It starts later, so that a point of its own file falls on a moment of the page that has no event of its own.
// point: s into the kept file. after: s from the cue's event to the moment, worked out from the numbers of the side that owns the moment.
import { powerPlan } from '../boss/finish/acting'
import { LINE7, RAISE } from '../boss/tune'

// The burst of the power-up, in s after the event `power-up`. The window is the one the page gives the figure (RAISED and FISTS of src/pages/step4/index.ts); the figure's own plan says when the flame lets go.
export const burstAfterPowerUp = (): number => LINE7.getup - LINE7.power + powerPlan({ at: 0, until: LINE7.rise - LINE7.getup - RAISE.early, fists: LINE7.power - LINE7.getup }).end

// Where the bell and the ping of the kept power-up sound begin, in s into its file (measured on audio/kept/power-up.wav, 29 November).
const BELL = 0.6

export const LATE: Record<string, { point: number; after: () => number }> = {
  'power-up': { point: BELL, after: burstAfterPowerUp }
}

// The s a cue starts after its event: 0 for every cue that is laid on its event.
export function lateOf(cue: string | undefined): number {
  const l = cue === undefined ? undefined : LATE[cue]
  return l ? Math.max(0, l.after() - l.point) : 0
}
