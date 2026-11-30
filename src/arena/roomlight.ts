// The film's room light for the boss scene: ONE curve of the film frame, 0 for day (the arena as it is approved, the look at the start) to 1 for storm dusk.
// The sky's file; every other part only reads it. It imports nothing. Outside a frame of the real film there is no film frame and the light is day: the live site and every still draw as they did.

// The cues the curve stands on, as film frames at 60 a second. PROVISIONAL: the one table to swap for the fight's cue file.
export const ROOM_CUES = { TICK: 7278, DARK: 7506, ARRIVAL: 7644, FORMED: 7819, POWERUP: 8747, STAGE2: 9108, FALL: 9558, FIRE: 9838, BREAKS_END: 10018, WALK: 10044, PRESS: 10370, END: 10436 } as const

// Every number of the curve.
export const ROOM = {
  // keys: [film frame, light], eased from one to the next. Day until DARK; the deck closes by ARRIVAL; the first round under a heavy sky; dusk a second after STAGE2 and through the blast; the sky opens in the WALK.
  keys: [
    [ROOM_CUES.TICK, 0],
    [ROOM_CUES.DARK, 0],
    [ROOM_CUES.ARRIVAL, 0.5],
    [ROOM_CUES.FORMED, 0.62],
    [ROOM_CUES.POWERUP, 0.7],
    [ROOM_CUES.STAGE2, 0.78],
    [ROOM_CUES.STAGE2 + 60, 1],
    [ROOM_CUES.BREAKS_END, 1],
    [ROOM_CUES.WALK, 0.92],
    [ROOM_CUES.WALK + 240, 0.6],
    [ROOM_CUES.END, 0.55]
  ],
  // shaft: the hole of clear sky and its one shaft of light on the Submit button: the frame it starts to open and the frames it takes.
  shaft: { from: ROOM_CUES.WALK, frames: 240 }
} as const

const ease = (t: number): number => { const k = Math.min(1, Math.max(0, t)); return k * k * (3 - 2 * k) }

// The room's light at a film frame, 0 day to 1 storm dusk. Frames may be fractions (the shutter's samples).
export function roomLight(frame: number): number {
  const keys = ROOM.keys
  if (!(frame > keys[0][0])) return keys[0][1]
  for (let i = 1; i < keys.length; i++) {
    const a = keys[i - 1]!, b = keys[i]!
    if (frame <= b[0]) return a[1] + (b[1] - a[1]) * ease((frame - a[0]) / (b[0] - a[0]))
  }
  return keys[keys.length - 1]![1]
}

// How far the hole of clear sky and its shaft of light on the Submit button have opened at a film frame, 0 to 1.
export function roomShaft(frame: number): number {
  return ease((frame - ROOM.shaft.from) / ROOM.shaft.frames)
}

// The frame of the real film that is being drawn, or null: said by the film's drawing and by nothing else.
let filmFrame: number | null = null
export const setFilmFrame = (frame: number | null): void => { filmFrame = frame }
export const filmFrameNow = (): number | null => filmFrame

// The same two for the picture now being drawn: day and no shaft whenever it is not a frame of the real film, or not a frame of this scene.
const inScene = (): boolean => filmFrame !== null && filmFrame >= ROOM_CUES.TICK && filmFrame <= ROOM_CUES.END
export const roomLightNow = (): number => (inScene() ? roomLight(filmFrame!) : 0)
export const roomShaftNow = (): number => (inScene() ? roomShaft(filmFrame!) : 0)
