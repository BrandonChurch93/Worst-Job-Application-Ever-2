// The bed the film's arrow walks down into on its way to the button. The cut is the wreck's: it hands in how deep its bed lies at a place of the page (px under the floor) and the film frame from which. Nothing is handed in outside the film, and the feet stay on the floor.
export type BedAt = (pageX: number, pageY: number, frame: number) => { deep: number; from: number }

export const WALK_BED = { half: 14, most: 90 } as const

let bed: BedAt | null = null

export const setWalkBed = (f: BedAt | null): void => { bed = f }

// How far under the floor the feet stand at a place of the page on a film frame, px: the bed under the middle of the feet and a little before and behind it, so that a wall is walked down and not dropped off.
export function walkSink(pageX: number, pageY: number, frame: number | null, dir = 1): number {
  if (!bed || frame === null) return 0
  let sum = 0
  for (const k of [-1, 0, 1]) {
    const b = bed(pageX + dir * k * WALK_BED.half, pageY, frame)
    sum += frame >= b.from ? Math.min(WALK_BED.most, Math.max(0, b.deep)) : 0
  }
  return sum / 3
}
