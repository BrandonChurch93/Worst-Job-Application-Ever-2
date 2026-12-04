import { restPose } from '../../cursor/body'
import type { PartMaker } from '../../real/types'
import { homePose } from '../../stage/camera'
import type { DrawList } from '../../stage/types'
import type { Scene, SceneCaption, SceneCue } from '../types'
import { BORDERS, GRID, at as frameAt, trackSecondsAt } from './clock'
import { FOLDERS, LAYERS, PICTURE_LAYERS, SPANS, atOf, type At, type Caption, type Cell, type Layer, type Span } from './contract'

// The fight scene: a page of its own, gathered from its grid (contract.ts). Wiring's file: a cell or a kit file that is laid in its place is found here
// by its place, so no builder edits this file or any shared one to add theirs. A cell that is not there draws nothing.
const CELLS = import.meta.glob<Cell>('./s*/*.ts', { eager: true })
const KIT = import.meta.glob<{ parts?: Record<string, PartMaker>; panel?: Panel }>('./kit/*.ts', { eager: true })
// The words on the frame: the kit file `kit/words.ts` may export `panel`, which is given the line that lies on the frame and pushes its panel on the list,
// over every picture layer. With none, a frame shows no words.
type Panel = (row: Caption, at: At, out: DrawList) => void
// One wire between two kits, asked for by the wreck's: the wreck is told how to read the room (the arena's `roomMade`), so it wears the room's stuff and
// rides the room's slabs. Either kit missing, nothing is wired.
const wire = (KIT['./kit/wreck.ts'] as { wreckRoomIs?: (read: unknown) => void } | undefined)?.wreckRoomIs
const made = (KIT['./kit/room.ts'] as { roomMade?: unknown } | undefined)?.roomMade
if (wire && made) wire(made)

export const ID = 'fight'
const cell = (span: Span, layer: Layer): Cell | undefined => CELLS[`./${span.folder}/${layer}.ts`]
// A file in a sequence folder that is no layer of the contract, or a folder that is no sequence, is a mistake the page says at once.
const KNOWN = new Set(Object.values(FOLDERS).flatMap((folder) => LAYERS.map((l) => `./${folder}/${l}.ts`)))
for (const path of Object.keys(CELLS)) if (!KNOWN.has(path)) throw new Error(`no cell of the fight scene: ${path}`)

// The makers of the scene's real parts, one kit file a body owner. A part of the scene is named `fight-...`: no old part is taken over.
export const parts: Record<string, PartMaker> = {}
for (const [path, kit] of Object.entries(KIT)) {
  for (const [name, maker] of Object.entries(kit.parts ?? {})) {
    if (!name.startsWith(`${ID}-`)) throw new Error(`the part "${name}" of ${path} is not named ${ID}-...`)
    if (name in parts) throw new Error(`two kit files make the part "${name}"`)
    parts[name] = maker
  }
}

export const borders = BORDERS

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

export const scene: Scene = { id: ID, page: `scene-${ID}`, width: 1920, height: 1080, frames: GRID.frames, trackLead: -frameAt(`${GRID.firstBar}.1`), trackSecondsAt, spans: SPANS, placeFrame: frameAt, frameAt: frameOf, cues, captions }
