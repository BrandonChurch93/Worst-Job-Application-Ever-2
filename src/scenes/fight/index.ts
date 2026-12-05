import { restPose } from '../../cursor/body'
import type { PartMaker } from '../../real/types'
import { homePose } from '../../stage/camera'
import type { DrawList } from '../../stage/types'
import type { Scene, SceneCaption, SceneCue } from '../types'
import { BORDERS, GRID, at as frameAt, trackSecondsAt } from './clock'
import { plan53 } from './clock/now'
import { FOLDERS, LAYERS, NEW_SPANS, PICTURE_LAYERS, PLAN, SPANS, atOf, newAtOf, type At, type Caption, type Cell, type Layer, type NewSpan, type Span } from './contract'
import { oneBody, parts as oneParts } from './one53'
import { wreckOf53 } from './wires53'

// The fight scene: a page of its own, gathered from its grid (contract.ts). Wiring's file: a cell or a kit file that is laid in its place is found here
// by its place, so no builder edits this file or any shared one to add theirs. A cell that is not there draws nothing.
// The cells of the second plan (the cut of 53 bars) lie in the folders n0 to n6 and are found in the same way. None is asked while the 55-bar cut plays.
const CELLS = import.meta.glob<Cell>(['./s*/*.ts', './n*/*.ts'], { eager: true })
const KIT = import.meta.glob<{ parts?: Record<string, PartMaker>; panel?: Panel }>('./kit/*.ts', { eager: true })
// The words on the frame: the kit file `kit/words.ts` may export `panel`, which is given the line that lies on the frame and pushes its panel on the list,
// over every picture layer. With none, a frame shows no words.
type Panel = (row: Caption, at: At, out: DrawList) => void
// One wire between two kits, asked for by the wreck's: the wreck is told how to read the room (the arena's `roomMade`), so it wears the room's stuff and
// rides the room's slabs. Either kit missing, nothing is wired.
const wire = (KIT['./kit/wreck.ts'] as { wreckRoomIs?: (read: unknown) => void } | undefined)?.wreckRoomIs
const made = (KIT['./kit/room.ts'] as { roomMade?: unknown } | undefined)?.roomMade
if (wire && made) wire(made)
// Where a line of words begins and ends on the second plan: the words' kit says (inside a carried run, the carried frame); without it, the plan's own frame.
const lineAt = (KIT['./kit/words.ts'] as { lineFrame?: (name: string) => number } | undefined)?.lineFrame ?? plan53.at

export const ID = 'fight'
const cell = (span: Span | NewSpan, layer: Layer): Cell | undefined => CELLS[`./${span.folder}/${layer}.ts`]
// A file in a sequence folder that is no layer of the contract, or a folder that is no sequence, is a mistake the page says at once.
const KNOWN = new Set(Object.values(FOLDERS).flatMap((folder) => LAYERS.map((l) => `./${folder}/${l}.ts`)))
for (const path of Object.keys(CELLS)) if (!KNOWN.has(path)) throw new Error(`no cell of the fight scene: ${path}`)

// The makers of the scene's real parts, one kit file a body owner. A part of the scene is named `fight-...`: no old part is taken over.
export const parts: Record<string, PartMaker> = {}
for (const [path, kit] of Object.entries(KIT)) {
  for (const [name, maker] of Object.entries(kit.parts ?? {})) {
    if (!name.startsWith(`${ID}-`)) throw new Error(`the part "${name}" of ${path} is not named ${ID}-...`)
    // A part of the second plan (its name ends in -53) is made only when that plan plays: the 55-bar cut holds no maker it never asks.
    if (name.endsWith('-53') && PLAN !== 'plan53') continue
    if (name in parts) throw new Error(`two kit files make the part "${name}"`)
    parts[name] = maker
  }
}
// The second plan's parts that no kit file hands over by itself (wires53.ts): made only when that plan plays, under the same two rules.
if (PLAN === 'plan53') for (const [name, maker] of Object.entries(wreckOf53().parts)) {
  if (!name.startsWith(`${ID}-`)) throw new Error(`the part "${name}" of wires53.ts is not named ${ID}-...`)
  if (name in parts) throw new Error(`two files make the part "${name}"`)
  parts[name] = maker
}
// The second plan's one machine body (one53.ts): made only when that plan plays, under the same two rules.
if (PLAN === 'plan53') for (const [name, maker] of Object.entries(oneParts)) {
  if (!name.startsWith(`${ID}-`)) throw new Error(`the part "${name}" of one53.ts is not named ${ID}-...`)
  if (name in parts) throw new Error(`two files make the part "${name}"`)
  parts[name] = maker
}

export const borders = PLAN === 'plan53' ? plan53.BORDERS : BORDERS

// The arrow as the view wants one where the scene shows none.
const NONE = restPose(960, 540, { onPage: false })
const frameOf = (n: number): ReturnType<Scene['frameAt']> => {
  const at = atOf(n)
  const span = SPANS.find((s) => s.id === at.seq)!
  const list: DrawList = []
  for (const layer of PICTURE_LAYERS) cell(span, layer)?.draw?.(at, list)
  const panel = KIT['./kit/words.ts']?.panel
  if (panel) for (const row of cell(span, 'words')?.captions ?? []) if (n >= frameAt(row.in) && n < frameAt(row.out)) panel(row, at, list)
  const arrow = cell(span, 'hero')?.cursor?.(at) ?? null
  const pose = cell(span, 'lens')?.lens?.(at) ?? homePose(0)
  return { frame: { list, cursor: arrow ?? NONE, cursors: arrow ? [arrow] : [], turn: 0, scroll: 0, page: `scene-${ID}`, view: pose, time: n / GRID.fps }, pose }
}

const cues = (): SceneCue[] => SPANS.flatMap((s) => (cell(s, 'cues')?.cues ?? []).map((c) => ({ frame: frameAt(c.at), name: c.name, at: c.at }))).sort((a, b) => a.frame - b.frame)
const captions = (): SceneCaption[] => SPANS.flatMap((s) => (cell(s, 'words')?.captions ?? []).map((c) => ({ from: frameAt(c.in), to: frameAt(c.out), text: c.text }))).sort((a, b) => a.from - b.from)


// THE SECOND PLAN (the keeper's switch clock/plan.json says plan53; never committed so). The scene is then the cut of 53 bars: its length, its sequences
// and its places are the second clock's. On a frame, layer by layer: the cell of the n folder if there is one, asked with the frame of the 53 bars;
// if there is none and the frame lies in a run of bars the two cuts share, the cell of the 55-bar cut, asked with the frame of ITS cut on the same place
// of the music (plan53's `today`), so it plays frame for frame in its new place and its file is not touched; in the bars only the new cut has, nothing.
// So a layer whose kit reads the clock that plays gets a cell in every n folder, and a layer whose kit stays on the 55-bar cut is carried.
// The words and the cues go the same way: a new cell's by the second clock, an old cell's carried to where its bars now lie; what lies in a bar the new
// cut does not play is left out, and a line of words that runs over the end of a shared run ends there.
const olden = (n: number): { at: At; span: Span; frame: number } | null => {
  const t = plan53.today(n)
  if (!t) return null
  const at = atOf(t.frame)
  return { at, span: SPANS.find((s) => s.id === at.seq)!, frame: t.frame }
}
const newFrameOf = (n: number): ReturnType<Scene['frameAt']> => {
  const at = newAtOf(n)
  const span = NEW_SPANS.find((s) => s.id === at.seq)!
  const old = olden(n)
  const list: DrawList = []
  for (const layer of PICTURE_LAYERS) {
    const mine = cell(span, layer), from = list.length
    if (mine) mine.draw?.(at, list)
    else if (old) cell(old.span, layer)?.draw?.(old.at, list)
    // The machine is one body through the whole plan (one53.ts): whichever cut's body the layer pushed gives it its place on the list.
    if (layer === 'machine') oneBody(list, from, n)
  }
  const panel = KIT['./kit/words.ts']?.panel
  const words = cell(span, 'words')
  if (panel && words) { for (const row of words.captions ?? []) if (n >= lineAt(row.in) && n < lineAt(row.out)) panel(row, at, list) }
  else if (panel && old) for (const row of cell(old.span, 'words')?.captions ?? []) if (old.frame >= frameAt(row.in) && old.frame < frameAt(row.out)) panel(row, old.at, list)
  const hero = cell(span, 'hero'), lens = cell(span, 'lens')
  const arrow = (hero ? hero.cursor?.(at) : old ? cell(old.span, 'hero')?.cursor?.(old.at) : null) ?? null
  // A lens cell of the n folder that hands back nothing leaves the frame to the lens of the 55-bar cut that is carried there.
  const pose = (lens ? lens.lens?.(at) : null) ?? (old ? cell(old.span, 'lens')?.lens?.(old.at) : null) ?? homePose(0)
  return { frame: { list, cursor: arrow ?? NONE, cursors: arrow ? [arrow] : [], turn: 0, scroll: 0, page: `scene-${ID}`, view: pose, time: n / plan53.GRID.fps }, pose }
}
// Where a frame of the 55-bar cut lies in the second plan, if its bar is played there and no cell of the n folder has taken that layer over.
const carried = (frame: number, layer: Layer): number | null => {
  const m = plan53.fromToday(frame)
  if (!m) return null
  return cell(NEW_SPANS.find((s) => m.frame >= s.first && m.frame < s.until) ?? NEW_SPANS[0]!, layer) ? null : m.frame
}
const newCues = (): SceneCue[] => [
  ...NEW_SPANS.flatMap((s) => (cell(s, 'cues')?.cues ?? []).map((c) => ({ frame: plan53.at(c.at), name: c.name, at: c.at }))),
  ...SPANS.flatMap((s) => (cell(s, 'cues')?.cues ?? []).flatMap((c) => { const f = carried(frameAt(c.at), 'cues'); return f === null ? [] : [{ frame: f, name: c.name, at: plan53.nameAt(f).name }] }))
].sort((a, b) => a.frame - b.frame)
const newCaptions = (): SceneCaption[] => [
  ...NEW_SPANS.flatMap((s) => (cell(s, 'words')?.captions ?? []).map((c) => ({ from: lineAt(c.in), to: lineAt(c.out), text: c.text }))),
  ...SPANS.flatMap((s) => (cell(s, 'words')?.captions ?? []).flatMap((c) => {
    const from = carried(frameAt(c.in), 'words'), run = plan53.fromToday(frameAt(c.in)), last = plan53.fromToday(frameAt(c.out) - 1)
    if (from === null || !run) return []
    return [{ from, to: last && last.run === run.run ? last.frame + 1 : run.run.frame + run.run.frames, text: c.text }]
  }))
].sort((a, b) => a.from - b.from)

const scene55: Scene = { id: ID, page: `scene-${ID}`, width: 1920, height: 1080, frames: GRID.frames, trackLead: -frameAt(`${GRID.firstBar}.1`), trackSecondsAt, spans: SPANS, placeFrame: frameAt, frameAt: frameOf, cues, captions }
const scene53: Scene = { id: ID, page: `scene-${ID}`, width: 1920, height: 1080, frames: plan53.GRID.frames, trackLead: -plan53.at(`${plan53.GRID.firstBar}.1`), trackSecondsAt: plan53.trackSecondsAt, spans: NEW_SPANS, placeFrame: plan53.at, frameAt: newFrameOf, cues: newCues, captions: newCaptions }
export const scene: Scene = PLAN === 'plan53' ? scene53 : scene55
