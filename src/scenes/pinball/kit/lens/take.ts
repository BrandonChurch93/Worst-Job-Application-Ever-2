// PINBALL SCENE, THE LENS KIT (pin_lens). What the lens reads of the take, and under which names. THE TAKE IS THE CLOCK: no frame is typed in a lens file.
// The shape is the pinball builder's (src/scenes/pinball/take.ts, STATED by him 1:56 AM MT Dec 4): frameOf(name) throws on a name the take does not
// have; ballAt(n) gives the ball's place in balls as src/table/layout.ts writes places and its speed in true balls a second; n may be a fraction.
export interface Ball { x: number; y: number; z: number; vx: number; vy: number; vz: number; speed: number; st: string; fire: string; rate: number }
export interface Take { frameOf(name: string): number; ballAt(n: number): Ball; takeLength: number }

// THE ONE TABLE OF NAMES (ruling R4): my word for a place of the take on the left, the take's name on the right. When the pinball builder's list of names
// stands, this table is the one edit.
export const NAMES = {
  // borders and cuts: each view begins on one
  in: 'seq1',
  shot12: 'shot1.2',
  shot13: 'shot1.3',
  shot14: 'shot1.4',
  seq2: 'seq2',
  shot24: 'shot2.4',
  shot25: 'shot2.5',
  shot31: 'shot3.1',
  shot32: 'shot3.2',
  shot33: 'shot3.3',
  seq4: 'seq4',
  shot42: 'shot4.2',
  shot43: 'shot4.3',
  shot44: 'shot4.4',
  shot45: 'shot4.5',
  shot52: 'shot5.2',
  shot53: 'shot5.3',
  shot54: 'shot5.4',
  shot55: 'shot5.5',
  shot56: 'shot5.6',
  page: 'page',
  // events a view moves on
  cupCatch: 'cupCatch',
  lampPlate: 'lampPlate',
  lampCorporate: 'lampCorporate',
  laneOut: 'laneOut',
  sling1: 'sling1',
  try1Kick: 'try1Kick',
  try1Land: 'try1Land',
  edge1: 'edge1',
  lightning1: 'lightning1',
  slam: 'firehouseSlam',
  thump1: 'thump1',
  thump2: 'thump2',
  kick: 'firehouseKick',
  try3Land: 'try3Land',
  click1: 'click1',
  click2: 'click2',
  click3: 'click3',
  smash: 'smash',
  hqBlow: 'hqBlow'
} as const
export type Name = keyof typeof NAMES
