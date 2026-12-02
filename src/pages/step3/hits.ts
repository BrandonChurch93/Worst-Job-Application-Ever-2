import * as film from '../../config'
import { stepHz } from '../../config'
import { cueOfEvent } from '../../audio/cues'
import { GRAVITY, TIERS, table, tierAt } from '../../table/layout'
import { TAP, type TableEvent, type Tapped } from '../../table/physics'
import { alike, noSight, real, steelOf, watch, type Sight } from './seen'

// Brandon's note of December 2 on the pinball's sound: a ball hits many things that send no sound event. The film's page sends one for each such hit, read from the contact tap, which moves nothing.
// on: the film's own switch (PINBALL_HITS in src/config.ts); off, the page sends what it sent. word: the first part of the event's name; the rest is the kind of thing, its name, the ball (0 is the clear ball) and the speed straight into the thing in ball widths a second.
// apart: steps of the sim a touch may break for and still be the same touch. again: steps between two blows inside one touch. blow: ball widths a second, the change of speed in one step and the speed straight in from which a touch that is held counts as a new blow.
// near: steps before a touch in which the sim's own word for the same ball and thing, if it has a sound, is that touch's sound. turn: degrees, and gain: share of the speed, from which a throw of the sim with no body there counts as a hit (a shut lift door). same: ball widths a second, under which a speed has not changed.
export const HEARD = { on: (film as { PINBALL_HITS?: boolean }).PINBALL_HITS === true, word: 'touch', apart: 3, again: 6, blow: 1, near: 3, turn: 15, gain: 0.2, same: 0.000001 }
// The sim's own throws, each with the kind of thing that throws: where the page gives one no sound, it is a hit like any other.
export const THROWN: Record<string, string> = { bumper: 'bumper', sling: 'sling', shot: 'bat' }
export const BALL_KIND = 'ball'
export const DOOR = { kind: 'door', name: 'lift.door' }

export interface Ears { open: Record<string, [number, number]>; told: [number, number, string][]; sight: Sight }
export interface Hit { name: string; ball: number; x: number; y: number }
export const noEars = (): Ears => ({ open: {}, told: [], sight: noSight() })

let got: { t: Tapped; names: Map<number, [string, string]>; kicks: number[][]; thrown: number[][] }[] = []
let prior: typeof TAP.on = null
let read = 0
const take: NonNullable<typeof TAP.on> = (t, names) => {
  got.push({ t, names, kicks: TAP.kicks.slice(t.inner), thrown: TAP.kicks.slice(Math.min(read, t.inner), t.inner) })
  if (prior) prior(t, names)
  else TAP.kicks.length = 0
  read = TAP.kicks.length
}

// The page listens to the tap or stops: a reader that a script set before is still told. Such a reader may leave the list of throws as it is; the page then reads each throw once, from where it read last.
export const attend = (on: boolean): void => {
  if (on && TAP.on !== take) {
    prior = TAP.on
    TAP.on = take
    got = []
    read = TAP.kicks.length
  } else if (!on && TAP.on === take) {
    TAP.on = prior
    prior = null
    got = []
    read = 0
  }
}

const said = (ears: Ears, step: number, ball: number, id: string): boolean => ears.told.some((e) => step - e[0] >= 0 && step - e[0] <= HEARD.near && e[1] === ball && alike(e[2], id))

// The sim's word for a ball and a thing has a sound of its own on this step.
export const voiced = (ears: Ears, step: number, e: TableEvent, name: string): void => {
  if (cueOfEvent(name) !== undefined) ears.told.push([step, e.ball, e.id])
}

const named = (kind: string, id: string, ball: number, speed: number): string => `${HEARD.word}:${kind}:${id}:${ball}:${speed.toFixed(2)}`

// The hits of the steps the sim made since the last call, each with no sound of its own: called after the page has sent the sim's own events of the step.
export const heardIn = (ears: Ears, step: number, shown: (ball: number, x: number, y: number) => boolean): Hit[] => {
  const out: Hit[] = []
  const fall = GRAVITY / stepHz
  for (const { t, names, kicks, thrown } of got) {
    const first = out.length
    for (const e of t.events) {
      const kind = THROWN[e.name]
      const bat = kind === THROWN['shot'] ? table.flippers.find((f) => f.tier === tierAt(e.y) && f.side === e.id) : undefined
      real(ears.sight, step, e.ball, bat ? bat.id : e.id)
      if (kind === undefined || said(ears, step, e.ball, e.id)) continue
      const k = kicks.find((q) => q[0] === e.ball)
      out.push({ name: named(kind, bat ? bat.id : e.id, e.ball, k ? Math.hypot(k[3]!, k[4]!) : 0), ball: e.ball, x: e.x, y: e.y })
      ears.told.push([step, e.ball, e.id])
    }
    for (const k of kicks) {
      const [i, x, y, a0, a1, b0, b1] = k as [number, number, number, number, number, number, number]
      if (t.events.some((e) => e.ball === i)) continue
      const a = Math.hypot(a0, a1)
      const b = Math.hypot(b0, b1)
      const turn = a > 0 && b > 0 ? (Math.abs(Math.atan2(a0 * b1 - a1 * b0, a0 * b0 + a1 * b1)) * 180) / Math.PI : 0
      if (!(turn > HEARD.turn || Math.abs(b - a) > HEARD.gain * Math.max(a, 1))) continue
      if (Math.sign(a0) === Math.sign(b0) || Math.abs(a1 - b1) >= HEARD.same) continue
      out.push({ name: named(DOOR.kind, `${TIERS[tierAt(y)]}.${DOOR.name}`, i, Math.abs(a0)), ball: i, x, y })
    }
    t.touch.forEach((list, i) => {
      const pre = t.pre[i]
      const post = t.post[i]
      if (!list || !pre || !post) return
      for (const c of list) {
        if (c[5]! <= 0) continue
        const [kind, id] = names.get(c[0]!) ?? ['', '']
        const other = kind === BALL_KIND ? Number(id) : -1
        if (other >= 0 && other < i) continue
        const key = `${i}|${kind}|${id}`
        const o = other >= 0 ? t.pre[other] : null
        const straight = Math.abs((pre[2]! - (o ? o[2]! : 0)) * c[3]! + (pre[3]! - (o ? o[3]! : 0)) * c[4]!)
        const changed = Math.hypot(post[2]! - pre[2]!, post[3]! - pre[3]! - fall)
        const e = ears.open[key]
        let hit = false
        if (e && step - e[0] >= 0 && step - e[0] <= HEARD.apart) {
          e[0] = step
          if (changed > HEARD.blow && straight > HEARD.blow && step - e[1] >= HEARD.again) hit = true
          if (changed > HEARD.blow) e[1] = step
        } else {
          ears.open[key] = [step, step]
          hit = true
        }
        if (!hit) continue
        const thing = other >= 0 ? steelOf(other) : id
        if (other >= 0 ? i === 0 && said(ears, step, 0, thing) : said(ears, step, i, thing)) continue
        out.push({ name: named(kind, thing, i, straight), ball: i, x: pre[0]!, y: pre[1]! })
      }
    })
    for (const h of out.slice(first)) real(ears.sight, step, h.ball, h.name.split(':')[2]!)
    out.push(...watch(ears.sight, step, t, names, thrown, shown))
  }
  got = []
  for (const key of Object.keys(ears.open)) if (step - ears.open[key]![0] > HEARD.apart || step < ears.open[key]![0]) delete ears.open[key]
  ears.told = ears.told.filter((e) => step - e[0] >= 0 && step - e[0] <= HEARD.near)
  return out
}
