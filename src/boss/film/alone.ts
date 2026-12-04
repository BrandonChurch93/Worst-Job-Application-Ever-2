import { ownFrameNow, playedFrameNow, restedNow, setPlayedFrame } from '../../film-clock'

// What is kept for a whole session is made as on no frame of the film: the fight's clock then gives every frame of the file the last frame it is played on, whatever frame is on the screen.
export function unseen<T>(make: () => T): T {
  const played = playedFrameNow(), own = ownFrameNow()
  if (played === null || (globalThis as any).__sw?.nomend) return make()
  setPlayedFrame(null)
  try { return make() } finally { setPlayedFrame(played, own) }
}

// What a rest keeps from its first frame is asked as on that frame, whatever frame of the rest is on the screen.
export function asRestBegan<T>(make: () => T): T {
  const played = playedFrameNow(), own = ownFrameNow(), rested = restedNow()
  if (played === null || own === null || rested <= 0) return make()
  setPlayedFrame(played - rested, own - rested)
  try { return make() } finally { setPlayedFrame(played, own) }
}
