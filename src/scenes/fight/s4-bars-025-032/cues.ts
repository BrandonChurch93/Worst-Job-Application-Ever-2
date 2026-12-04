// FIGHT SCENE, ROUND TWO, the cues layer. The first pass: one kept sound a row. The sound itself is a wav outside git, laid through wiring's hook.
// A name starts with fight: so that the film's own mix lays nothing of its own on it. Places are written as bar.beat of the cut; no frame is typed by hand.
import type { Cue } from '../contract'

const rows: readonly (Cue & { gainDb: number; headSeconds?: number; what: string })[] = [
  { at: '25.1', name: 'fight:slab-fire.1', gainDb: -2, what: 'uppercut' },
  { at: '25.3', name: 'fight:healthbar-drop', gainDb: -3, what: 'he blocks (my row)' },
  { at: '26.2+', name: 'fight:stamp', gainDb: -3, what: 'side kick' },
  { at: '26.3', name: 'fight:slab-drop.2', gainDb: -5, what: 'flurry 1' },
  { at: '26.3+', name: 'fight:flipper-save', gainDb: -3, what: 'flurry 2' },
  { at: '26.4', name: 'fight:slab-drop.2', gainDb: -5, what: 'flurry 3' },
  { at: '26.4+', name: 'fight:flipper-save', gainDb: -3, what: 'flurry 4' },
  { at: '27.1', name: 'fight:cannon-fire', gainDb: -3, what: 'helm butt' },
  { at: '27.3', name: 'fight:slab-fire.2', gainDb: -3, what: 'wing swat' },
  { at: '27.3+', name: 'fight:ball-open', gainDb: -2, what: 'the jagged glass left standing bursts' },
  { at: '28.1', name: 'fight:keys-break', gainDb: -6, what: 'his slide out of the shards' },
  { at: '28.2+', name: 'fight:dart-hit.1', gainDb: 0, what: 'the marks, soft' },
  { at: '28.3', name: 'fight:turret-cannon', gainDb: -4, what: 'rocket 1' },
  { at: '28.3+', name: 'fight:cannon-fire', gainDb: -4, what: 'rocket 2' },
  { at: '28.4', name: 'fight:cannon-fire', gainDb: -4, what: 'rocket 3' },
  { at: '28.4+', name: 'fight:cannon-fire', gainDb: -4, what: 'rocket 4' },
  { at: '29.1', name: 'fight:bolt-hit.2', gainDb: -4, what: 'hand blast 1' },
  { at: '29.1+', name: 'fight:bolt-hit.3', gainDb: -4, what: 'hand blast 2' },
  { at: '29.1a', name: 'fight:finish-break-1', gainDb: -4, what: "the knee's plate bursts off, a sixteenth after" },
  { at: '29.3', name: 'fight:finish-break-3', gainDb: -3, what: 'the knee gives' },
  { at: '29.4', name: 'fight:slab-drop.1', gainDb: -3, what: "the hull's edge meets the floor" },
  { at: '30.1', name: 'fight:stamp', gainDb: -3, what: 'heel drop' },
  { at: '30.2+', name: 'fight:slab-drop.2', gainDb: -5, what: 'his landing' },
  { at: '30.3', name: 'fight:slab-drop.1', gainDb: -3, what: 'stamp 1' },
  { at: '30.3+', name: 'fight:slab-fire.1', gainDb: -3, what: 'stamp 2' },
  { at: '30.4', name: 'fight:slab-drop.1', gainDb: -3, what: 'stamp 3' },
  { at: '31.1', name: 'fight:arena-split', gainDb: -4, what: 'the weight comes on, the slab cracks' },
  { at: '31.3', name: 'fight:slab-fire.2', gainDb: -3, what: 'the throw' },
  { at: '32.1', name: 'fight:doors-slam', gainDb: -3, what: 'fist on glass that holds' },
  { at: '32.2+', name: 'fight:healthbar-drop', gainDb: -4, what: 'hands on metal' },
  { at: '32.3', name: 'fight:finish-break-2', gainDb: -3, what: 'the tear' },
  { at: '32.4', name: 'fight:bolt-hit.1', gainDb: -4, what: 'rib 1' },
  { at: '32.4e', name: 'fight:bolt-hit.1', gainDb: -4, what: 'rib 2' },
  { at: '32.4+', name: 'fight:bolt-hit.1', gainDb: -4, what: 'rib 3' },
  { at: '32.4a', name: 'fight:bolt-hit.1', gainDb: -3, what: 'rib 4' },
]

export const cues: readonly Cue[] = rows
