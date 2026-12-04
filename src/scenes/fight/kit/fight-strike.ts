// THE STRIKE TEST BY NUMBERS, for the keeper of a struck body (the fight helper's file). A blow is laid for a strip only when its numbers hold, so this file
// reckons them from plain functions of the frame and prints them: for the seven frames about contact (three before to three after) the place of the struck
// body, its speed a frame, the place of the striking point and the gap between the two. Places are page pixels with the height over the floor as the third
// number, because depth cannot be read from a picture. Nothing here draws, and nothing is kept from frame to frame.
export type P3 = readonly [number, number, number]

export interface StrikeRow {
  /** The frame, and how many frames it lies after contact (-3 to 3). */
  frame: number
  k: number
  /** The middle of the struck body and how far it went since the frame before, in pixels a frame. */
  body: P3
  speed: number
  /** The striking point, where its keeper gives one, and how far it lies from the nearest place of the body's line (less the two reaches; never under 0). */
  striker: P3 | null
  gap: number | null
}

export interface StrikeAsk {
  /** The frame of contact, asked of the clock by bar and beat by the caller. */
  contact: number
  /** The line of the struck body on a frame: its places from end to end (the first is taken as its middle unless `middle` is given). */
  body: (frame: number) => readonly P3[]
  middle?: (frame: number) => P3
  /** The striking point on a frame, by its keeper; null where it is not out. */
  striker?: (frame: number) => P3 | null
  /** How far the body reaches about its line and the striking point about its place (half their thickness), in pixels. 0 is the strictest. */
  reach?: number
}

const sub = (a: P3, b: P3): P3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const dot = (a: P3, b: P3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const len = (a: P3): number => Math.hypot(a[0], a[1], a[2])
// How far a point lies from the stretch between two places.
function off(p: P3, a: P3, b: P3): number {
  const ab = sub(b, a), l2 = dot(ab, ab)
  const u = l2 > 0 ? Math.min(1, Math.max(0, dot(sub(p, a), ab) / l2)) : 0
  return len(sub(p, [a[0] + ab[0] * u, a[1] + ab[1] * u, a[2] + ab[2] * u]))
}
/** How far a point lies from a body's line (its places joined end to end), less `reach`; 0 when it touches or overlaps. */
export function gapTo(point: P3, line: readonly P3[], reach = 0): number {
  if (!line.length) return Infinity
  let d = len(sub(point, line[0]))
  for (let i = 1; i < line.length; i++) d = Math.min(d, off(point, line[i - 1], line[i]))
  return Math.max(0, d - reach)
}

/** The seven rows about contact. */
export function strikeRows(ask: StrikeAsk): StrikeRow[] {
  const mid = (f: number): P3 => ask.middle?.(f) ?? ask.body(f)[0]
  const rows: StrikeRow[] = []
  for (let k = -3; k <= 3; k++) {
    const frame = ask.contact + k, body = mid(frame), striker = ask.striker?.(frame) ?? null
    rows.push({ frame, k, body, speed: len(sub(body, mid(frame - 1))), striker, gap: striker ? gapTo(striker, ask.body(frame), ask.reach ?? 0) : null })
  }
  return rows
}

export interface StrikeVerdict {
  /** Test 1: on the frame of contact the gap is nothing. null: no striking point was given, so it is not judged here. */
  contact: boolean | null
  /** Test 3: the speed on the frame after contact against the frame before it (Infinity from rest), and whether it is at least three times. */
  times: number
  hard: boolean
  /** Test 3 also: after contact the body goes away from the striking point (or, where the body given IS the struck point, the way the striking point came
   *  in). null: no striking point was given. */
  away: boolean | null
  holds: boolean
}

/** The verdict on the rows: contact (the gap is 0 on the frame of contact), a hard change of speed (three times), and away from the striker. */
export function strikeVerdict(rows: readonly StrikeRow[]): StrikeVerdict {
  const at = (k: number): StrikeRow => rows.find((r) => r.k === k)!
  const before = at(-1).speed, after = at(1).speed
  const times = before > 1e-9 ? after / before : after > 1e-9 ? Infinity : 0
  const hard = times >= 3
  const hit = at(0)
  const contact = hit.gap === null ? null : hit.gap <= 1e-6
  // The way the blow pushes: from the striking point to the body's middle; where the two are one place (the body given is the struck point itself),
  // the way the striking point came in on its last frame.
  const came = at(-1).striker
  const push = !hit.striker ? null : len(sub(hit.body, hit.striker)) > 1 ? sub(hit.body, hit.striker) : came ? sub(hit.striker, came) : null
  const away = push ? dot(sub(at(1).body, hit.body), push) > 0 : null
  return { contact, times, hard, away, holds: hard && contact !== false && away !== false }
}

const n1 = (v: number): string => (Number.isFinite(v) ? `${v.toFixed(1)} times` : 'from rest')
const p3 = (p: P3 | null): string => (p ? `${p[0].toFixed(0)} by ${p[1].toFixed(0)}, ${p[2].toFixed(0)} up` : 'none given')
/** The print for a report: one line a frame and the verdict, in plain words. `plan` is the count the frames are of ("plan53" or "cut55"); `who` is the
 *  word for the struck body in the lines ("he" unless it is the machine or a point of it). */
export function strikePrint(name: string, plan: string, rows: readonly StrikeRow[], who = 'he'): string {
  const v = strikeVerdict(rows)
  return [
    `${name} (${plan} scene frames; page pixels, then the height)`,
    ...rows.map((r) => `  contact ${r.k < 0 ? 'minus' : r.k > 0 ? 'plus' : 'itself'}${r.k ? ' ' + Math.abs(r.k) : ''}, frame ${r.frame}: ${who} ${p3(r.body)}; speed ${r.speed.toFixed(1)} a frame; striking point ${p3(r.striker)}; gap ${r.gap === null ? 'not judged' : r.gap.toFixed(1)}`),
    `  CONTACT ${v.contact === null ? 'NOT JUDGED (no striking point given)' : v.contact ? 'HOLDS' : 'FAILS'}; SPEED ${n1(v.times)}: ${v.hard ? 'HOLDS' : 'FAILS'}; AWAY FROM THE STRIKER ${v.away === null ? 'NOT JUDGED' : v.away ? 'HOLDS' : 'FAILS'}`,
  ].join('\n')
}
