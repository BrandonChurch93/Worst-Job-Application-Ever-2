// The step row as the film shows it with Step 2 out: four discs reading 1 to 4 (ruling of 6:32 PM MT December 1). Film only, behind "stepRow" of src/film-order.json.
// The discs keep their places from the left, the fifth goes, the lit disc sits one place left from the step after the cut on, and the heading's one digit follows.
// "stepRowWay": "left" as above; "centred" sets the four half a place to the right; "spaced" spreads the four over the width of the five (Partner's update 12).
import raw from '../../config/showcase.json'
import order from '../film-order.json'
import { progressCentre } from '../shell/parts'
import { words } from '../shell/words'
import type { DrawList, Shape } from '../stage/types'

export const STEP_ROW = { four: order.stepRow === 4 && order.cutStep2, way: order.stepRowWay as 'left' | 'centred' | 'spaced', out: raw.film.units.findIndex((u) => u.id === 'step2'), last: raw.film.units.length - 1 }

const DISC = /^progress-(\d)(-numeral)?$/
const HEADING = /^copy:step(\d)\.heading$/

export const filmStep = (step: number): number => (STEP_ROW.four && step > STEP_ROW.out ? step - 1 : step)

export function filmRow(list: DrawList, unit: string): void {
  if (!STEP_ROW.four) return
  const step = raw.film.units.findIndex((u) => u.id === unit)
  if (step < 1) return
  const lit = filmStep(step)
  const pitch = progressCentre(2).x - progressCentre(1).x
  const place = (n: number): number => (n === step ? lit : n === lit ? step : n)
  const shift = (to: number): number => (STEP_ROW.way === 'centred' ? pitch / 2 : STEP_ROW.way === 'spaced' ? ((to - 1) * pitch) / (STEP_ROW.last - 2) : 0)
  for (let i = list.length - 1; i >= 0; i--) {
    const s = list[i]!
    const disc = DISC.exec(s.id)
    if (disc) {
      const to = place(Number(disc[1]))
      if (to === STEP_ROW.last) list.splice(i, 1)
      else if (to !== Number(disc[1]) || shift(to) !== 0) list[i] = moved(s, to, (to - Number(disc[1])) * pitch + shift(to), disc[2] !== undefined)
    } else if (s.id === 'progress-rail') list[i] = STEP_ROW.way === 'spaced' ? s : { ...s, x: s.x + shift(1), w: s.w - pitch }
    else if (s.id === 'heading' && s.words !== undefined && HEADING.test(s.words) && lit !== step) list[i] = { ...s, words: 'runtime:heading', text: words(s.words).replace(String(step), String(lit)) }
  }
}

const moved = (s: Shape, to: number, dx: number, numeral: boolean): Shape => (numeral ? { ...s, id: `progress-${to}-numeral`, x: s.x + dx, words: `data:numerals.${to}` } : { ...s, id: `progress-${to}`, x: s.x + dx })
