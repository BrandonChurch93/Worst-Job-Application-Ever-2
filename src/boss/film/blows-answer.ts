import { hash01 } from '../../core/random'
import { BLOWS, type Blow } from '../../cursor/film/blows'
import { barrelSparks } from './barrel'
import { fightClock } from '../fight/score'
import { bossPlaceAt } from './act'
import { CUE } from './cues'

export const ANSWER = {
  own: 1000,
  flash: { frames: 3, px: [24, 40], hand: 0 },
  sparks: { count: [12, 30], life: 40, out: [4, 12], up: [4, 11], pull: 0.55, aside: [0.6, 1.5], late: 2, short: 0.6, size: [0.7, 1.6], cone: { wide: 0.9, lift: 0.5, least: 0.15, start: 5, near: 60, down: 0.5, thin: 0.6 }, crowd: { on: true as boolean, gap: 6, fade: 8 } },
  dent: { r: [9, 22], cool: 80, keep: 0.35 },
  stagger: { back: [10, 46], blast: 1.5, pitch: [0.02, 0.1], kick: 2.2, roll: 0.05, helm: [0.12, 0.4], dip: [16, 60], nod: 1.6, peak: 2, rest: 26, ring: 0.42, fade: 7 },
  torn: { force: 0.9, life: 70, out: [6, 10], up: [9, 14], pull: 0.5, spin: [0.2, 0.5] }
} as const

const mix = (r: readonly number[], k: number): number => r[0]! + (r[1]! - r[0]!) * k

// The blows are counted in the fight's own frames (the cue sheet's long count); the film asks by the frame of its file. Every reader here takes the file's frame
// and puts it through the fight's clock. A row the file never reaches (the fight's length off: every row from the arms cue on) is no blow.
const CLOCK = { steps: 48 } as const
export const blowClock = (file: number): number => fightClock(file)
export const blowsLast = (): number => fightClock(CUE.ARMS - 1)
export function blowFile(own: number): number {
  if (fightClock(own) === own) return own
  let lo = Math.min(own, CUE.ROUND2), hi = own
  for (let n = 0; n < CLOCK.steps; n++) { const mid = (lo + hi) / 2; if (fightClock(mid) < own) lo = mid; else hi = mid }
  return hi
}

export interface Stagger { x: number; y: number; pitch: number; roll: number; helm: number; dip: number }
export function staggerOf(b: Blow, index: number, age: number): Stagger | null {
  const S = ANSWER.stagger
  if (age < 0 || age >= S.rest) return null
  const e = age < S.peak ? age / S.peak : Math.exp(-(age - S.peak) / S.fade) * (0.5 + 0.5 * Math.cos((age - S.peak) * S.ring)) * (1 - age / S.rest)
  const back = mix(S.back, b.force) * (b.kind === 'blast' ? S.blast : 1) * e
  const down = Math.max(0, Math.min(1, b.down ?? 0))
  return { x: b.from[0] * back * (1 - down), y: b.from[1] * back * (1 - down), dip: mix(S.dip, b.force) * down * e, pitch: mix(S.pitch, b.force) * (b.kind === 'kick' ? S.kick : 1) * e * (1 - down * (1 + S.nod)), roll: S.roll * b.force * e * (hash01(index, 1, 131) < 0.5 ? -1 : 1), helm: b.kind === 'kick' ? 0 : mix(S.helm, b.force) * e }
}
export function staggerAt(frame: number): Stagger {
  const out: Stagger = { x: 0, y: 0, pitch: 0, roll: 0, helm: 0, dip: 0 }
  const own = blowClock(frame), last = blowsLast()
  BLOWS.forEach((b, i) => {
    if (b.frame > last) return
    const one = staggerOf(b, i, own - b.frame)
    if (!one) return
    out.x += one.x
    out.y += one.y
    out.pitch += one.pitch
    out.dip += one.dip
    out.roll += one.roll
    out.helm = Math.min(1, out.helm + one.helm)
  })
  return out
}

export interface Landed { index: number; fwd: number; left: number; z: number; dir: [number, number]; force: number; kind: Blow['kind']; age: number }
const landed = (b: Blow, index: number, own: number): Landed => {
  const at = bossPlaceAt(blowFile(b.frame))
  const c = Math.cos(at.heading), s = Math.sin(at.heading)
  const dx = b.x - at.x, dy = b.y - at.y
  return { index, fwd: dx * c + dy * s, left: dx * s - dy * c, z: b.z, dir: [b.from[0] * c + b.from[1] * s, b.from[0] * s - b.from[1] * c], force: b.force, kind: b.kind, age: own - b.frame }
}

export interface Dent extends Landed { r: number; heat: number }
export function dentsAt(frame: number): Dent[] {
  const D = ANSWER.dent
  const out: Dent[] = []
  const own = blowClock(frame), last = blowsLast()
  BLOWS.forEach((b, i) => {
    if (b.frame > last) return
    if (own < b.frame) return
    const l = landed(b, i, own)
    out.push({ ...l, r: mix(D.r, b.force), heat: D.keep + (1 - D.keep) * Math.exp(-l.age / D.cool) })
  })
  return out
}

export function tornAt(frame: number): Landed[] {
  const out: Landed[] = []
  const own = blowClock(frame), last = blowsLast()
  BLOWS.forEach((b, i) => { if (b.frame <= last && b.force >= ANSWER.torn.force && own >= b.frame) out.push(landed(b, i, own)) })
  return out
}

export function handClear(frame: number, lead: number, trail: number): number {
  let near = Infinity
  const own = blowClock(frame), last = blowsLast()
  for (const b of BLOWS) if (b.frame <= last && b.kind !== 'blast') { const d = own - b.frame; near = Math.min(near, d < 0 ? -d - lead : d - trail) }
  return near
}

export interface BlowSpark { index: number; x: number; y: number; z: number; from: [number, number]; age: number; force: number; kind: Blow['kind']; flash: number; count: number; down: number }
function crowdOf(i: number, frame: number): number {
  const C = ANSWER.sparks.crowd, next = BLOWS[i + 1]
  if (!C.on || !next || next.frame - BLOWS[i]!.frame > C.gap || frame < next.frame) return 1
  return Math.max(0, 1 - (frame - next.frame) / C.fade)
}

export function blowSparks(frame: number): BlowSpark[] {
  const A = ANSWER
  const out: BlowSpark[] = []
  const own = blowClock(frame), last = blowsLast()
  BLOWS.forEach((b, i) => {
    if (b.frame > last) return
    const age = own - b.frame
    if (age < 0 || age > A.sparks.life) return
    out.push({ index: i, x: b.x, y: b.y, z: b.z, from: b.from, age, force: b.force, kind: b.kind, down: b.down ?? 0, flash: age < A.flash.frames ? mix(A.flash.px, b.force) * (b.kind === 'blast' ? 1 : A.flash.hand) : 0, count: b.kind !== 'blast' && age < A.sparks.late ? 0 : Math.round(mix(A.sparks.count, b.force) * crowdOf(i, own)) })
  })
  barrelSparks().forEach((b, i) => {
    const age = frame - b.frame
    if (age < 0 || age > A.sparks.life) return
    out.push({ index: A.own + i, x: b.x, y: b.y, z: b.z, from: b.from, age, force: b.force, kind: 'kick', down: 0, flash: age < A.flash.frames ? mix(A.flash.px, b.force) : 0, count: Math.round(mix(A.sparks.count, b.force)) })
  })
  return out
}
