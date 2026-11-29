import { registerData } from '../../shell/words'

// TRIAL (Orders PV6 and PV7 of the Builder): the first screen while it waits, so that it does not read as a page whose panel never loaded.
// `REST.page` is the setting: `was` (the page as it was), `a` or `b`. The address may ask for another: `?rest=was`, `?rest=a`, `?rest=b`.
//   a, no new words: the port draws from the first moment (dust and the lit rim, at `idle` of the whole pull), and a printed track of marks runs from the words' column to the port and travels toward it.
//   b, the same and a button in the words' column, on the port's line, at the track's start. Its label is ONE line of new words, a DRAFT, kept here and not in content/copy.json, which is locked.
// When the port takes the arrow the marks run into the port (`rush` px a second squared more) and the button's label is torn off after them; the cap goes down only if it was pressed, and stays down. All of it is gone, or out of the frame, before the video joins.
export type Rest = 'was' | 'a' | 'b'

export const REST = {
  // The setting. `b` is a DRAFT until its words are approved: `a` is the same page without the button.
  page: 'b' as Rest,
  // How hard the port draws while it waits, of 1, and from how far, of the whole reach of its streaks; the reach grows to the whole as the port winds up.
  idle: 0.3,
  reach: 0.55,
  // While it only waits the port draws motes in place of streaks (Order PV7, point 6): shorter, fewer, and no ring of air. False: the streaks of Order PV6.
  motes: true,
  // The track: the mark, its size in px, the px from one to the next, how fast they travel a second, how far before the port's ring the last one stands, and how much faster they run each second once the port has the arrow.
  mark: '\u203a',
  px: 40,
  pitch: 58,
  speed: 46,
  short: 26,
  rush: 2600,
  // The button: the px between its end and the first mark, the seconds its label lies on the pressed cap before it is torn off, the seconds over which the label's ink goes from light to dark as it lifts (4 frames of 60), the seconds it takes to the port, and how far it turns on the way, in radians.
  gap: 34,
  hold: 0.1,
  inked: 4 / 60,
  flight: 0.8,
  spin: 0.9
}

// DRAFT words: not approved. They go to Brandon through Partner before they may stand on the site.
registerData('draft', { step3Start: 'Begin assessment' })
export const START_WORDS = 'data:draft.step3Start'

// The page's rest: what the address asks for, or the setting.
export const restOf = (search: string | null): Rest => {
  const v = search === null ? null : new URLSearchParams(search).get('rest')
  return v === 'was' || v === 'a' || v === 'b' ? v : REST.page
}

export const restTrial = (): Rest => restOf(typeof location === 'undefined' ? null : location.search)
