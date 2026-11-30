export type BlowKind = 'punch' | 'kick' | 'blast'
export interface Blow { frame: number; x: number; y: number; z: number; from: [number, number]; kind: BlowKind; force: number; down?: number }

export const BLOWS: readonly Blow[] = [
  { frame: 9180, x: 689, y: 600, z: 205, from: [0.93, -0.37], kind: 'punch', force: 0.4 },
  { frame: 9186, x: 700, y: 578, z: 180, from: [0.97, -0.24], kind: 'punch', force: 0.5 },
  { frame: 9192, x: 684, y: 612, z: 215, from: [0.88, -0.47], kind: 'punch', force: 0.6 },
  { frame: 9198, x: 696, y: 588, z: 165, from: [0.95, -0.31], kind: 'punch', force: 0.7 },
  { frame: 9204, x: 689, y: 600, z: 200, from: [0.93, -0.37], kind: 'punch', force: 0.8 },
  { frame: 9250, x: 700, y: 596, z: 95, from: [0.93, -0.37], kind: 'kick', force: 1 },
  { frame: 9470, x: 940, y: 544, z: 110, from: [-1, 0.02], kind: 'blast', force: 0.9 },
  { frame: 9500, x: 716, y: 544, z: 110, from: [1, 0.03], kind: 'blast', force: 1 }
]
