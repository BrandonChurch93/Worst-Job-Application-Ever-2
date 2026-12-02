// A ball of the pinball table meets a thing that has no sound event of its own: touch:<kind>:<thing>:<ball>:<speed>, sent by the film's page only.
// A seen knock is its own sort, seen:<kind>:<thing>:<ball>:<speed>:<step of the throw>: the page throws a ball again with nothing touched and the eye reads a knock.
// Each sound is cut from kept sounds as the mix is made: nothing is filed in audio/kept and nothing is generated. No pitch offset: level and take vary.
import * as film from '../config'
import { highPass, lowPass, type Sound } from './dsp'

// The film's own switch (PINBALL_HITS in src/config.ts): off, the page sends no touch and the mix lays none.
export const touchOn = (film as { PINBALL_HITS?: boolean }).PINBALL_HITS === true

// The switch for the seen knocks (PINBALL_SEEN in src/config.ts): off, the mix lays none of them. They need PINBALL_HITS too.
export const seenOn = (film as { PINBALL_SEEN?: boolean }).PINBALL_SEEN === true

export interface TouchPart { from: string; ms: number; outMs: number; low?: number; high?: number; db?: number }

export const TOUCH = {
  prefix: 'touch:',
  seenPrefix: 'seen:',
  seenLeadFrames: 6,
  keeps: ['bat', 'bumper', 'sling', 'target', 'gate'],
  peak: 0.316,
  fullSpeed: 40,
  fullSpeedBalls: 60,
  floorDb: -20,
  windowFrames: 6,
  voices: 4,
  crowdDb: -12,
  besideDb: -6,
  besideFrames: 3,
  onsetShare: 0.05,
  leadSamples: 12,
  inMs: 0.3
}

export const touchTakes: Record<string, TouchPart[][]> = {
  wall: [[{ from: 'ball-drop', ms: 75, outMs: 40, low: 2500 }], [{ from: 'pin-target', ms: 70, outMs: 40, low: 2000 }]],
  post: [[{ from: 'slab-drop.2', ms: 90, outMs: 40 }], [{ from: 'drop-target.1', ms: 70, outMs: 40, low: 2500 }]],
  guide: [[{ from: 'flipper-save', ms: 60, outMs: 30, high: 1500 }], [{ from: 'reel-stop', ms: 45, outMs: 30 }]],
  bat: [[{ from: 'key-tap', ms: 62, outMs: 30 }, { from: 'skip', ms: 60, outMs: 30, db: -4 }], [{ from: 'pin-kick', ms: 70, outMs: 40, low: 1200 }]],
  building: [[{ from: 'drop-target.2', ms: 85, outMs: 45 }], [{ from: 'row-open', ms: 80, outMs: 45 }]],
  steel: [[{ from: 'flipper.2', ms: 45, outMs: 25, high: 2000 }], [{ from: 'bumper.4', ms: 45, outMs: 25, high: 2000 }], [{ from: 'flipper.3', ms: 40, outMs: 25, high: 2500 }]],
  clear: [
    [{ from: 'ball-open', ms: 35, outMs: 20 }, { from: 'flipper.2', ms: 35, outMs: 20, high: 2000, db: -8 }],
    [{ from: 'ball-open', ms: 35, outMs: 20 }, { from: 'bumper.4', ms: 35, outMs: 20, high: 2000, db: -8 }]
  ],
  door: [[{ from: 'doors-slam', ms: 110, outMs: 60 }]],
  bumper: [[{ from: 'pin-bumper', ms: 210, outMs: 60 }]]
}

const kindOfThing: Record<string, string> = { wall: 'wall', guide: 'guide', rubber: 'post', post: 'post', sling: 'post', bat: 'bat', building: 'building', door: 'door', bumper: 'bumper' }

// The cues of the table's own hits, which a touch beside them must not hide.
export const standingHits: string[] = ['pin-bumper', 'sling', 'flipper', 'flipper-save', 'pin-target', 'drop-target', 'spinner', 'pin-bell', 'pin-kick', 'scoop-kick', 'plunger']

export const touchId = (kind: string, take: number): string => `touch-${kind}.${take + 1}`

export interface Touch { kind: string; thing: string; ball: number; speed: number; seen?: boolean }

export function touchOf(name: string): Touch | null {
  const seen = name.startsWith(TOUCH.seenPrefix)
  if (!seen && !name.startsWith(TOUCH.prefix)) return null
  const [k, thing, ball, speed] = name.slice((seen ? TOUCH.seenPrefix : TOUCH.prefix).length).split(':')
  const v = Number(speed)
  const b = Number(ball)
  if (!k || !thing || !Number.isFinite(v) || !Number.isFinite(b)) return null
  const kind = k === 'ball' ? (b === 0 ? 'clear' : 'steel') : kindOfThing[k]
  return kind ? { kind, thing, ball: b, speed: v, ...(seen ? { seen } : {}) } : null
}

export function touchLevelDb(t: Touch): number {
  const full = t.kind === 'steel' || t.kind === 'clear' ? TOUCH.fullSpeedBalls : TOUCH.fullSpeed
  return Math.min(0, Math.max(TOUCH.floorDb, 20 * Math.log10(Math.max(t.speed, 1e-6) / full)))
}

function cutPart(x: Float32Array, sr: number, p: TouchPart): Float32Array {
  let top = 0
  for (let i = 0; i < x.length; i++) top = Math.max(top, Math.abs(x[i]!))
  let first = 0
  while (first < x.length && Math.abs(x[first]!) < top * TOUCH.onsetShare) first++
  const from = Math.max(0, first - TOUCH.leadSamples)
  let y: Float32Array = x.slice(from, Math.min(x.length, from + Math.round((p.ms / 1000) * sr)))
  if (p.low) y = lowPass(lowPass(y, sr, p.low), sr, p.low)
  if (p.high) y = highPass(highPass(y, sr, p.high), sr, p.high)
  const a = Math.round((TOUCH.inMs / 1000) * sr)
  const b = Math.min(y.length, Math.round((p.outMs / 1000) * sr))
  for (let i = 0; i < a && i < y.length; i++) y[i] = y[i]! * (i / a)
  for (let i = 0; i < b; i++) {
    const c = Math.cos(((i / b) * Math.PI) / 2)
    y[y.length - b + i] = y[y.length - b + i]! * c * c
  }
  return y
}

function toPeak(x: Float32Array, peak: number): Float32Array {
  let top = 0
  for (let i = 0; i < x.length; i++) top = Math.max(top, Math.abs(x[i]!))
  return top > 0 ? x.map((v) => (v * peak) / top) : x
}

// The touch sounds, by id. A take whose kept sounds are not all there is left out.
export function touchSounds(sounds: Map<string, Sound>, sr: number): Map<string, Float32Array> {
  const out = new Map<string, Float32Array>()
  for (const [kind, takes] of Object.entries(touchTakes)) {
    takes.forEach((parts, take) => {
      if (!parts.every((p) => sounds.has(p.from))) return
      const cuts = parts.map((p) => ({ x: toPeak(cutPart(sounds.get(p.from)!.channels[0]!, sr, p), 1), g: Math.pow(10, (p.db ?? 0) / 20) }))
      const sum = new Float32Array(Math.max(...cuts.map((c) => c.x.length)))
      for (const c of cuts) for (let i = 0; i < c.x.length; i++) sum[i] = sum[i]! + c.x[i]! * c.g
      out.set(touchId(kind, take), toPeak(sum, TOUCH.peak))
    })
  }
  return out
}

export interface TouchLaid { event: string; frame: number; x: number; kind: string; id: string; gainDb: number; lowered: string[]; seen: boolean }
export interface TouchSilent { event: string; frame: number; kind: string; why: string }

// Which touches sound, with which take and at which level. Nothing is dropped: past the ceiling a touch plays lower.
// A seen knock reaches the stage seenLeadFrames after its throw, once the page knows no true hit follows: it sounds on the throw.
export function touchPlan(events: { name: string; frame: number; x: number }[], standingFrames: number[], has: (id: string) => boolean): { laid: TouchLaid[]; silent: TouchSilent[] } {
  const all = events.flatMap((e, i) => {
    const t = touchOf(e.name)
    return t ? [{ ...e, ...t, frame: e.frame - (t.seen ? TOUCH.seenLeadFrames : 0), i }] : []
  })
  const silent: TouchSilent[] = []
  const close = (a: { frame: number }, b: { frame: number }) => Math.abs(a.frame - b.frame) < TOUCH.windowFrames
  // Who plays lower: the fastest take the places, voices of them within the window. Given `first` (those with a place before the seen knocks came)
  // and `keeps` (those of them that must not lose it), no newcomer is seated where that would cost one of `keeps` its place.
  const lowered = (list: typeof all, first?: Set<number>, keeps?: Set<number>): Set<number> => {
    const line = [...list].sort((a, b) => b.speed - a.speed || a.i - b.i)
    const full: typeof all = []
    const crowd = new Set<number>()
    line.forEach((e, n) => {
      const costs = first !== undefined && !first.has(e.i) && line.some((p, m) => m > n && keeps!.has(p.i) && close(p, e) && full.filter((o) => close(o, p)).length + 1 + line.filter((q, k) => k > n && k < m && first.has(q.i) && close(q, p)).length >= TOUCH.voices)
      if (!costs && full.filter((o) => close(o, e)).length < TOUCH.voices) full.push(e)
      else crowd.add(e.i)
    })
    return crowd
  }
  // A seen knock ranks by speed with the true hits, but a true hit of the clear ball or of a thing with a cue of its own keeps the place it has without the seen knocks: the seen knock steps down.
  const hits = all.filter((e) => !e.seen)
  const before = lowered(hits)
  const first = new Set(hits.filter((e) => !before.has(e.i)).map((e) => e.i))
  const keeps = new Set(hits.filter((e) => first.has(e.i) && (e.ball === 0 || TOUCH.keeps.includes(e.name.slice(TOUCH.prefix.length).split(':')[0]!))).map((e) => e.i))
  const crowd = hits.length === all.length ? before : lowered(all, first, keeps)
  const counts = new Map<string, number>()
  const laid: TouchLaid[] = []
  for (const e of all) {
    const takes = (touchTakes[e.kind] ?? []).map((_, k) => touchId(e.kind, k)).filter(has)
    if (!takes.length) {
      silent.push({ event: e.name, frame: e.frame, kind: e.kind, why: 'no kept sound to cut it from' })
      continue
    }
    const n = counts.get(e.kind) ?? 0
    counts.set(e.kind, n + 1)
    const lowered: string[] = []
    let gainDb = touchLevelDb(e)
    if (crowd.has(e.i)) {
      gainDb += TOUCH.crowdDb
      lowered.push('crowd')
    }
    if (standingFrames.some((f) => e.frame - f >= 0 && e.frame - f <= TOUCH.besideFrames)) {
      gainDb += TOUCH.besideDb
      lowered.push('beside a standing hit')
    }
    laid.push({ event: e.name, frame: e.frame, x: e.x, kind: e.kind, id: takes[n % takes.length]!, gainDb, lowered, seen: e.seen === true })
  }
  return { laid, silent: silent.sort((a, b) => a.frame - b.frame) }
}
