import { beat, config, unitStart } from '../../config'
import { filmFrameNow } from '../../boss/film/cues'

const fps = config.film.fps
export const TYPING = { first: Math.round((unitStart('step1') + beat('step1.keyboard').from) * fps), until: Math.round((unitStart('step1') + beat('step1.email').to) * fps) } as const
// The film's typing part of step 1 in film frames, and whether the frame being drawn is one of them. Never on the live site, where no film frame is drawn.
export const typingNow = (): boolean => {
  const f = filmFrameNow()
  return f !== null && f >= TYPING.first && f < TYPING.until
}
