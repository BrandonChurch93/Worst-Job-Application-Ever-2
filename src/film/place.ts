// Where the scenes that are pages of their own lie in the film (order 678). Plain arithmetic on frames, no other file read: src/film/scenes.ts gives it the
// film's own numbers. A STRETCH is some frames of the film as its other switches play it (the INNER film), `from` to `until` - 1, shown as `frames` frames of
// something else: a scene's own frames, or none at all, which is a cut. The film with the stretches in it is the OUTER film: the frames a builder asks for.
// Before the first stretch the two count alike; after a stretch the outer frame is later by the frames the stretch is longer than what it replaces.
// Every frame outside a stretch is the inner film's own frame, asked for by its own number: nothing of it is drawn another way.
export interface Stretch { id: string; from: number; until: number; frames: number }
export interface Placed extends Stretch { first: number; shift: number }
export interface Placing {
  stretches: readonly Placed[]
  // The scene and its frame on an outer frame, or null where the inner film plays.
  at(outer: number): { id: string; n: number } | null
  // The inner frame of an outer frame that lies in no stretch.
  inner(outer: number): number
  // The outer frame of an inner frame. One that the film no longer shows falls on the first outer frame of its stretch (for a cut: the first frame after it).
  outer(inner: number): number
  // The outer film's frames for the inner film's.
  count(innerFrames: number): number
}

export const placing = (given: readonly Stretch[]): Placing => {
  const sorted = [...given].sort((a, b) => a.from - b.from)
  const stretches: Placed[] = []
  let shift = 0
  for (const [i, s] of sorted.entries()) {
    if (!Number.isInteger(s.from) || !Number.isInteger(s.until) || !Number.isInteger(s.frames) || s.until < s.from || s.frames < 0) throw new Error(`the stretch "${s.id}" is no stretch: ${s.from} to ${s.until}, ${s.frames} frames`)
    if (i > 0 && s.from < sorted[i - 1]!.until) throw new Error(`the stretches "${sorted[i - 1]!.id}" and "${s.id}" lie over each other`)
    stretches.push({ ...s, first: s.from + shift, shift })
    shift += s.frames - (s.until - s.from)
  }
  const after = (s: Placed): number => s.shift + s.frames - (s.until - s.from)
  return {
    stretches,
    at(outer) {
      for (const s of stretches) if (outer >= s.first && outer < s.first + s.frames) return { id: s.id, n: outer - s.first }
      return null
    },
    inner(outer) {
      let by = 0
      for (const s of stretches) if (outer >= s.first + s.frames) by = after(s)
      return outer - by
    },
    outer(inner) {
      let by = 0
      for (const s of stretches) {
        if (inner >= s.until) by = after(s)
        else if (inner >= s.from) return s.first
      }
      return inner + by
    },
    count: (innerFrames) => innerFrames + (stretches.length ? after(stretches[stretches.length - 1]!) : 0)
  }
}
