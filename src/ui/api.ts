// What the interface needs from the site, and what the site calls. The Builder builds against this file.
import { mountInterface } from './interface'
import { messagesOf } from './said'
import { makeQualityPicker, type QualityLevel, type QualityPicker } from './picker'
import { lessMotion, touchOnly } from './device'
import { ready } from './glyphs'
import { mountTouchMessage } from './touch'
import { mountProbe, PROBE_SCENES, type ProbeRunner, type ProbeScene } from '../probe'

export interface SoundApi {
  // False when the site has no sound files: the control is then not drawn.
  available(): boolean
  muted(): boolean
  setMuted(muted: boolean): void
  // Optional. True while the browser still blocks sound because the visitor has pressed nothing yet: the sound bar of the careers page is shown then.
  blocked?(): boolean
  // Optional. Allows sound from a press of the sound bar's button.
  allow?(): void
}

export interface QualityApi {
  // The ids of live.quality, best first.
  levels: string[]
  level(): string
  set(level: string): void
  // Optional. False when the address or the config names one level: the picker then leaves the level alone.
  // Left out, the interface reads live.defaultQuality: it picks by itself when that is "auto".
  auto?(): boolean
}

export interface FilmApi {
  seconds: number
  time(): number
  playing(): boolean
  play(): void
  pause(): void
  seek(seconds: number): void
}

export interface InterfaceApi {
  mode(): 'live' | 'film' | 'loop'
  // The element the picture is drawn in. The controls lay themselves over its rectangle and follow it when it moves.
  canvas: HTMLElement
  // 0 is the careers page, 1 to 5 are the steps.
  step(): number
  setStep(step: number): void
  // The current step's heading, as the page shows it, for the hidden live region.
  heading(): string
  // The messages the page shows now, oldest first. Each one is said once a step.
  messages(): string[]
  skipOffered(): boolean
  skip(): void
  watchFilm(): void
  backToSite(): void
  sound: SoundApi
  quality: QualityApi
  // The names of the diagnostic views, the current one, and how to change it.
  diagnostics: string[]
  diagnostic(): string
  setDiagnostic(view: string): void
  // Present in film mode: the playback controls are drawn from it.
  film?: FilmApi
  // The wall time of the last drawn frame in seconds, for the level picker.
  frameSeconds(): number
  // Optional. What lies under the row of live controls now. 'page': the empty strip above the title, so the row is drawn bare. 'light': pale content that has scrolled under it, so the row gets a pale capsule. 'dark': something dark such as a tier of the table, so the row turns pale on a dark capsule. Left out, it is 'page'.
  backing?(): 'page' | 'light' | 'dark'
  // Optional. How far the careers page's footer reaches up from the picture's lower edge now, in page px. The row in the lower left corner stands above it.
  foot?(): number
  // Optional. True while the page takes typed letters: the M key then belongs to the page, and the menu opens with Alt and M.
  typing?(): boolean
  // Optional. A button the page draws in the picture that a visitor may press now: its words and its box in page px, from the picture's top left. Null when there is none.
  // The interface lays a control with no ink of its own over it, after the row in the tab order: it carries the name, shows the focus ring, and takes Enter and Space.
  pageButton?(): { name: string; x: number; y: number; w: number; h: number } | null
  pressPageButton?(): void
}

export interface Mounted {
  // Called once a drawn frame.
  update(): void
  destroy(): void
}

export type { ProbeRunner, ProbeScene, QualityLevel, QualityPicker }
export { lessMotion, makeQualityPicker, messagesOf, mountInterface, mountProbe, mountTouchMessage, PROBE_SCENES, ready, touchOnly }
