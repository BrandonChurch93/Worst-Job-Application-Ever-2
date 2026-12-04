import { restPose } from '../../cursor/body'
import type { PartMaker } from '../../real/types'
import { homePose } from '../../stage/camera'
import type { DrawList } from '../../stage/types'
import type { Scene, SceneCue } from '../types'
import { FPS, FRAMES, at as frameAt } from './clock'
import { LAYERS, PICTURE_LAYERS, SPANS, atOf, type Cell, type Layer, type Span } from './contract'

// The pinball scene: a page of its own, gathered from its grid (contract.ts). Wiring's file: a cell or a kit file that is laid in its place is found here
// by its place, so no builder edits this file or any shared one to add theirs. A cell that is not there draws nothing.
const CELLS = import.meta.glob<Cell>('./s0*/*.ts', { eager: true })
const KIT = import.meta.glob<{ parts?: Record<string, PartMaker> }>('./kit/*.ts', { eager: true })

export const ID = 'pinball'
const cell = (span: Span, layer: Layer): Cell | undefined => CELLS[`./${span.folder}/${layer}.ts`]
// A file in a sequence folder that is no layer of the contract, or a folder that is no sequence, is a mistake the page says at once.
const KNOWN = new Set(SPANS.flatMap((s) => LAYERS.map((l) => `./${s.folder}/${l}.ts`)))
for (const path of Object.keys(CELLS)) if (!KNOWN.has(path)) throw new Error(`no cell of the pinball scene: ${path}`)

// The makers of the scene's real parts. A part of the scene is named `pinball-...`: no old part is taken over.
export const parts: Record<string, PartMaker> = {}
for (const [path, kit] of Object.entries(KIT)) {
  for (const [name, maker] of Object.entries(kit.parts ?? {})) {
    if (!name.startsWith(`${ID}-`)) throw new Error(`the part "${name}" of ${path} is not named ${ID}-...`)
    if (name in parts) throw new Error(`two kit files make the part "${name}"`)
    parts[name] = maker
  }
}

// The arrow as the view wants one where the scene shows none.
const NONE = restPose(960, 540, { onPage: false })
const frameOf = (n: number): ReturnType<Scene['frameAt']> => {
  const at = atOf(n)
  const span = SPANS.find((s) => s.id === at.seq)!
  const list: DrawList = []
  for (const layer of PICTURE_LAYERS) cell(span, layer)?.draw?.(at, list)
  const arrow = cell(span, 'hero')?.cursor?.(at) ?? null
  const pose = cell(span, 'lens')?.lens?.(at) ?? homePose(0)
  return { frame: { list, cursor: arrow ?? NONE, cursors: arrow ? [arrow] : [], turn: 0, scroll: 0, page: `scene-${ID}`, view: pose, time: n / FPS }, pose }
}

const cues = (): SceneCue[] => SPANS.flatMap((s) => (cell(s, 'cues')?.cues ?? []).map((c) => ({ frame: frameAt(c.at), name: c.name, at: c.at }))).sort((a, b) => a.frame - b.frame)

export const scene: Scene = { id: ID, page: `scene-${ID}`, width: 1920, height: 1080, frames: FRAMES, trackLead: 0, spans: SPANS, placeFrame: frameAt, frameAt: frameOf, cues, captions: () => [] }
