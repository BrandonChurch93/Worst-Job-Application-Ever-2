import { SCORE, setBreathSilence, setFightClock } from '../boss/fight/score'
import { FIGHT_BREATH, FIGHT_ON, FIGHT_ROOM, fightOwn } from '../film-clock'

// The film's clock (src/film-clock.ts, beside the config, which may load nothing of the film) with the fight helper's score told of it.
export * from '../film-clock'
if (FIGHT_ON) {
  setBreathSilence(FIGHT_BREATH)
  setFightClock(fightOwn)
}
// With the fight's length off the film plays the fight in the frames the file gives it. A score longer than that is cut off there: the cut says so and passes nothing.
export const fightRoomProblem = (): string | null => (!FIGHT_ON && SCORE.frames > FIGHT_ROOM ? `the fight is ${SCORE.frames - FIGHT_ROOM} frames longer than its room and is not whole` : null)
