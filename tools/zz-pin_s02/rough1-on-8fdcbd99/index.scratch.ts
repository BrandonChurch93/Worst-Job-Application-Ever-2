// SCRATCH, UNREAD (pin_s02). Would replace src/scenes/pinball/index.ts (md5 9e9560a6d832f569958ddd5faafc583e at wip/pin_s02-2 3d98bde5). My first rough stand-in of sequence 2 on the old clock (n 480 to 749), drawn in a side worktree on the scene base 8fdcbd99 before the take and the kits existed; dead.
// STAND-IN (pin_s02's): a pinball scene of one sequence, so that sequence 2 draws before the wiring helper's scene base is on GitHub.
import { restPose } from '../../cursor/body'
import type { PartMaker } from '../../real/types'
import { homePose } from '../../stage/camera'
import type { DrawList } from '../../stage/types'
import { APRON_H, APRON_Y, BALL } from '../../table/layout'
import type { Scene, SceneCue } from '../types'
import { PICTURE_LAYERS, type Cell } from './contract'
import { frameOf, takeLength } from './take'

const CELLS = import.meta.glob<Cell>('./s*/*.ts', { eager: true })
export const ID = 'pinball'
export const parts: Record<string, PartMaker> = {}
const FOLDER = './s02-f0480-0749'
const cell = (layer: string): Cell | undefined => CELLS[`${FOLDER}/${layer}.ts`]
const NONE = restPose(960, 540, { onPage: false })
const frameAt = (n: number): ReturnType<Scene['frameAt']> => {
  const at = { n }
  const list: DrawList = []
  for (const layer of PICTURE_LAYERS) cell(layer)?.draw?.(at, list)
  const arrow = cell('hero')?.cursor?.(at) ?? null
  const pose = cell('lens')?.lens?.(at) ?? homePose(0)
  return { frame: { list, cursor: arrow ?? NONE, cursors: arrow ? [arrow] : [], turn: 0, scroll: 0, page: `scene-${ID}`, view: pose, time: n / 60 }, pose }
}
const cues = (): SceneCue[] => (cell('cues')?.cues?.() ?? []).map((c) => ({ frame: frameOf(c.at), name: c.name, at: c.at })).sort((a, b) => a.frame - b.frame)
export const scene: Scene = {
  id: ID, page: `scene-${ID}`, width: 1920, height: Math.round((APRON_Y + APRON_H + 1) * BALL), frames: takeLength, trackLead: 0,
  spans: [{ id: 's02', name: 'the grind', first: 480, until: 750 }], placeFrame: (at) => frameOf(at), frameAt, cues, captions: () => []
}
