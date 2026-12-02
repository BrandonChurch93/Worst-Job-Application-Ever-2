// The film's room light for the boss scene: ONE curve of the film frame, 0 for day (the arena as it is approved, the look at the start) to 1 for storm dusk.
// The sky's file; every other part only reads it. Its frames are the fight's cues by name and its clock is the film's one clock, both from the cue file. Outside a frame of the real film there is no film frame and the light is day: the live site and every still draw as they did.
import { BREAKS, CUE, SCENE, filmFrameNow } from '../boss/film/cues'
import { look, room } from '../post/look'
import { shadowTall } from '../post/studio'
import { lavaBounceK, lavaDull, lavaSoot, lavaUnder, lavaWall } from './lava/under'

// The frames the storm takes to break after GONE: over them the room's light comes back from storm dusk to day.
export const ROOM_CLEARS = 120

// Every number of the curve.
export const ROOM = {
  // keys: [film frame, light], eased from one to the next. Day until ARRIVAL, the frame at which the Submit button comes out of the page and the boss begins to form: nothing darkens at the tick of the box; from there the daylight drains to a quarter of the page's light in 56 frames (frame 7700), as the hull rises; from there the room comes up to the first round's dusk as the boss forms; the first round under a heavy sky; the room goes dark within 20 frames of POWERUP and stays dark to ROUND2, so that the gold is the only light, and is back at the second round's dusk 30 frames after; dusk a second after STAGE2 and through the blast, easing a little toward the WALK as it did; the curve is read from these keys up to GONE, where the storm breaks (see `roomLight`).
  keys: [
    [SCENE.first, 0],
    [CUE.ARRIVAL, 0],
    [CUE.ARRIVAL + 56, 0.81],
    [CUE.FORMED, 0.62],
    [CUE.POWERUP, 0.7],
    [CUE.POWERUP + 20, 0.97],
    [CUE.ROUND2, 0.97],
    [CUE.ROUND2 + 30, 0.74],
    [CUE.STAGE2, 0.78],
    [CUE.STAGE2 + 60, 1],
    [BREAKS[BREAKS.length - 1]!, 1],
    [CUE.WALK, 0.96]
  ],
  // shaft: the hole of clear sky and its one shaft of light on the Submit button: the frame it starts to open and the frames it takes.
  shaft: { from: CUE.WALK, frames: 240 },
  // dark: the share of the room's own light that storm dusk takes away. strike: the share of that dark a full stroke of lightning gives back for its instant; a stroke gives by its square, so its dying tail leaves the room dark.
  dark: 0.93,
  strike: 0.9,
  // tall: how much more of its height a thing keeps for its shadow through the boss scene of the film, so the shadows are long. tallFrom: the frames after ARRIVAL at which it starts, whole at once: the frame of the first cut of the lens (7700), so while the Submit button rises out of the page and flies, its shadow is the page's own short one and lies under it, and the long shadows begin with the new picture
  tall: 0.4,
  tallFrom: 56,
  // rim: a cool light from low on the dusk horizon for the two stretches where the dark room loses the arrow and the boss's outline (from the roar at STAGE2 through the run after the change, the beams): [film frame, share] keys, eased like the curve; how strong it is at 1; its colour; how far round from the horizon the lens looks at it stands (radians; a quarter turn is the side) and how high (radians). It throws no shadow and lights what stands up, hardly the floor.
  rim: { keys: [[CUE.STAGE2 - 5, 0], [CUE.STAGE2, 1], [CUE.STAGE2 + 87, 1], [CUE.STAGE2 + 92, 0], [CUE.BEAMS3 - 5, 0], [CUE.BEAMS3, 1], [CUE.BEAMS3 + 100, 1], [CUE.VOLLEY, 0]], strength: 1.6, colour: [0.55, 0.72, 1.0], side: 1.75, high: 0.04 },
  // tint: the colour of the light that is left at storm dusk, for the key and for the fill: cold, steel blue.
  tint: { key: [0.56, 0.72, 1.0], dome: [0.44, 0.6, 1.0] }
} as const

const ease = (t: number): number => { const k = Math.min(1, Math.max(0, t)); return k * k * (3 - 2 * k) }

// The room's light at a film frame, 0 day to 1 storm dusk. Frames may be fractions (the shutter's samples).
const along = (keys: readonly (readonly [number, number])[], frame: number): number => {
  if (!(frame > keys[0][0])) return keys[0][1]
  for (let i = 1; i < keys.length; i++) {
    const a = keys[i - 1]!, b = keys[i]!
    if (frame <= b[0]) return a[1] + (b[1] - a[1]) * ease((frame - a[0]) / (b[0] - a[0]))
  }
  return keys[keys.length - 1]![1]
}
// After GONE the storm breaks: the dusk left is what the keys give at GONE times the square of what an even easing over `ROOM_CLEARS` frames would leave, so most of the day is back by the middle of them and all of it at their end, to the scene's last frame.
export function roomLight(frame: number): number {
  if (!(frame > CUE.GONE)) return along(ROOM.keys, frame)
  const left = 1 - ease((frame - CUE.GONE) / ROOM_CLEARS)
  return along(ROOM.keys, CUE.GONE) * left * left
}

// How far the day is back at a film frame, 0 to 1: 0 up to GONE, 1 from `ROOM_CLEARS` frames after it to the scene's last frame; between them the share of the dusk at GONE that is gone. For the other parts, whose own dark and glow after the blast follow it.
export function roomDay(frame: number): number {
  return frame > CUE.GONE ? 1 - roomLight(frame) / along(ROOM.keys, CUE.GONE) : 0
}

// The cool rim's share at a film frame, 0 to 1.
export function roomRim(frame: number): number {
  return along(ROOM.rim.keys, frame)
}

// How far the hole of clear sky and its shaft of light on the Submit button have opened at a film frame, 0 to 1.
export function roomShaft(frame: number): number {
  return ease((frame - ROOM.shaft.from) / ROOM.shaft.frames)
}

// How much more of its height a thing keeps for its shadow at a film frame: nothing before `tallFrom` frames after ARRIVAL, `tall` from that frame on, nothing after the scene.
export function roomTall(frame: number): number {
  return frame > SCENE.last || frame < CUE.ARRIVAL + ROOM.tallFrom ? 0 : ROOM.tall
}

// The same two for the picture now being drawn: day and no shaft whenever it is not a frame of the real film, or not a frame of this scene.
const frameIn = (): number | null => { const f = filmFrameNow(); return f !== null && f >= SCENE.first && f <= SCENE.last ? f : null }
export const roomLightNow = (): number => { const f = frameIn(); return f === null ? 0 : roomLight(f) }
export const roomRimNow = (): number => { const f = frameIn(); return f === null ? 0 : roomRim(f) }
export const roomShaftNow = (): number => { const f = frameIn(); return f === null ? 0 : roomShaft(f) }
// The same for the picture now being drawn: 0 whenever it is not a frame of the real film, or not a frame of this scene, so the live page reads nothing of it.
export const roomDayNow = (): number => { const f = frameIn(); return f === null ? 0 : roomDay(f) }

// The lightning's stroke now, 0 to 1, as the sky said it at its last posing.
let stroke = 0
export const setRoomStroke = (k: number): void => { stroke = Math.min(1, Math.max(0, k)) }

// What is left of the room's own light for the picture now being drawn, 1 by day: the one factor the room's lights are multiplied by.
export const roomDimNow = (): number => 1 - ROOM.dark * roomLightNow() * (1 - ROOM.strike * stroke * stroke)

// The key's and the fill's colours by day, as the look holds them when this file is first read.
const DAY = { key: [...look.key.colour], dome: [...look.dome.colour] } as const

// Writes that factor and the dusk's colour to the room's lights. Called at the start of each film frame, so that the room darkens before the arena is there, again by the ground once the sky has said its stroke, and once when the frame is drawn, which puts day back. Unless the arena calls it while it is posed (`posed`), it also puts back what only a posed arena writes: the cold beam's share of the room's light, the glass's, and the lava's light from below, so that a frame drawn without the arena does not keep them from the frame drawn before it.
export const roomLightApply = (posed = false): void => {
  const dim = roomDimNow(), k = roomLightNow()
  room.light = dim
  room.env = dim
  const frame = filmFrameNow()
  shadowTall.value = frame === null ? 0 : roomTall(frame)
  for (let i = 0; i < 3; i++) {
    look.key.colour[i] = DAY.key[i]! + (ROOM.tint.key[i]! - DAY.key[i]!) * k
    look.dome.colour[i] = DAY.dome[i]! + (ROOM.tint.dome[i]! - DAY.dome[i]!) * k
  }
  if (posed) return
  room.beam = 1
  room.glass = 1
  lavaUnder.value = 0
  lavaDull.value = 0
  lavaWall.value.set(0, 0)
  lavaBounceK.value.set(0, 0)
  lavaSoot.value.z = 0
}
