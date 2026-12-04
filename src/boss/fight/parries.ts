// The things the standing figure strikes in round two that are not the boss: the frame and place of the strike (page px, `z` above the floor), where the struck thing lands (`to`, page px) and the frame it lands (`lands`).
export type ParryWhat = 'shot' | 'rocket' | 'volley'
export interface Parry { frame: number; what: ParryWhat; x: number; y: number; z: number; to: [number, number]; lands: number }

export const PARRIES: readonly Parry[] = [
  { frame: 8925, what: 'shot', x: 411, y: 496, z: 75, to: [250, 421], lands: 8939 },
  { frame: 9954, what: 'rocket', x: 759, y: 454, z: 243, to: [1010, 490], lands: 10011 },
  { frame: 11668, what: 'volley', x: 190, y: 470, z: 113, to: [261, 122], lands: 11694 },
  { frame: 11683, what: 'volley', x: 214, y: 473, z: 30, to: [157, 712], lands: 11718 }
]
