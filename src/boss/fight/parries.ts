// The things the standing figure strikes in round two that are not the boss: the frame and place of the strike (page px, `z` above the floor), where the struck thing lands (`to`, page px) and the frame it lands (`lands`).
export type ParryWhat = 'shot' | 'rocket' | 'volley'
export interface Parry { frame: number; what: ParryWhat; x: number; y: number; z: number; to: [number, number]; lands: number }

export const PARRIES: readonly Parry[] = [
  { frame: 8873, what: 'shot', x: 392, y: 451, z: 77, to: [392, 451], lands: 8873 },
  { frame: 9060, what: 'rocket', x: 1171, y: 230, z: 138, to: [1831, 82], lands: 9068 },
  { frame: 9465, what: 'volley', x: 1155, y: 384, z: 115, to: [1283, 771], lands: 9470 },
  { frame: 9476, what: 'volley', x: 1127, y: 389, z: 33, to: [457, 701], lands: 9482 },
  { frame: 9489, what: 'volley', x: 1136, y: 370, z: 68, to: [1115, 895], lands: 9494 },
  { frame: 9502, what: 'volley', x: 1155, y: 393, z: 104, to: [1004, 258], lands: 9506 },
  { frame: 9513, what: 'volley', x: 1097, y: 392, z: 102, to: [676, 269], lands: 9518 }
]
