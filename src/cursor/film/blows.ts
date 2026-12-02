// Every blow the standing figure lands on the boss in round two of the film: the frame of contact, the place on the page (`x`, `y`) and the height above the floor (`z`), all in page px; the direction the blow travels (`from`, a unit vector on the page, y down); and how hard (`force`, 0 to 1). `down` is the share of the blow's own direction that points down (0 level, 1 straight down), written where the boss helper's answer reads it (agreed with it December 2, 16:48Z: the hull is pushed into the floor by that share and shoved along `from` by the rest); a row without it is read as level. tests/c8s-fight-down.test.ts holds each share to the pose. Kept in frame order.
export type BlowKind = 'punch' | 'kick' | 'blast'
export interface Blow { frame: number; x: number; y: number; z: number; from: [number, number]; kind: BlowKind; force: number; down?: number }

export const BLOWS: readonly Blow[] = [
  { frame: 9039, x: 783, y: 608, z: 93, from: [1, 0], kind: 'punch', force: 0.6 },
  { frame: 9097, x: 794, y: 766, z: 163, from: [1, 0], kind: 'kick', force: 0.7 },
  { frame: 9125, x: 782, y: 572, z: 40, from: [1, 0], kind: 'punch', force: 0.35 },
  { frame: 9132, x: 794, y: 608, z: 34, from: [1, 0], kind: 'punch', force: 0.35, down: 0.33 },
  { frame: 9139, x: 796, y: 611, z: 37, from: [1, 0], kind: 'punch', force: 0.35, down: 0.33 },
  { frame: 9147, x: 810, y: 589, z: 97, from: [1, 0], kind: 'punch', force: 0.35, down: 0.82 },
  { frame: 9154, x: 816, y: 589, z: 80, from: [1, 0], kind: 'kick', force: 0.8 },
  { frame: 9325, x: 805, y: 522, z: 112, from: [1, 0], kind: 'punch', force: 0.7 },
  { frame: 9354, x: 820, y: 515, z: 68, from: [1, 0], kind: 'punch', force: 0.3 },
  { frame: 9382, x: 857, y: 435, z: 144, from: [1, 0], kind: 'punch', force: 0.5 },
  { frame: 9439, x: 720, y: 445, z: 75, from: [1, 0], kind: 'punch', force: 0.45 },
  { frame: 9482, x: 735, y: 441, z: 84, from: [1, 0], kind: 'kick', force: 0.55 },
  { frame: 9525, x: 735, y: 433, z: 140, from: [1, 0], kind: 'punch', force: 0.55 },
  { frame: 9554, x: 760, y: 431, z: 163, from: [1, 0], kind: 'punch', force: 0.9 },
  { frame: 9611, x: 904, y: 441, z: 175, from: [1, 0], kind: 'kick', force: 1 },
  { frame: 10068, x: 874, y: 480, z: 96, from: [1, 0], kind: 'kick', force: 0.75 },
  { frame: 10411, x: 1164, y: 376, z: 54, from: [-1, 0], kind: 'punch', force: 1 },
  { frame: 11354, x: 537, y: 460, z: 181, from: [-1, 0], kind: 'punch', force: 0.85, down: 0.8 },
  { frame: 11497, x: 549, y: 460, z: 194, from: [-1, 0], kind: 'kick', force: 1, down: 1 },
  { frame: 11554, x: 267, y: 470, z: 50, from: [1, 0], kind: 'punch', force: 0.9 },
  { frame: 11725, x: 499, y: 470, z: 179, from: [1, 0], kind: 'blast', force: 0.3 },
  { frame: 11740, x: 521, y: 490, z: 130, from: [0.997, 0.077], kind: 'blast', force: 0.33 },
  { frame: 11768, x: 521, y: 473, z: 194, from: [1, 0.004], kind: 'blast', force: 0.36 },
  { frame: 11783, x: 544, y: 500, z: 140, from: [0.993, 0.117], kind: 'blast', force: 0.39 },
  { frame: 11790, x: 546, y: 490, z: 184, from: [0.997, 0.076], kind: 'blast', force: 0.42 },
  { frame: 11797, x: 570, y: 518, z: 120, from: [0.981, 0.193], kind: 'blast', force: 0.45 },
  { frame: 11804, x: 572, y: 509, z: 169, from: [0.986, 0.164], kind: 'blast', force: 0.48 },
  { frame: 11811, x: 591, y: 526, z: 145, from: [0.972, 0.237], kind: 'blast', force: 0.51 },
  { frame: 11818, x: 593, y: 514, z: 189, from: [0.981, 0.195], kind: 'blast', force: 0.54 },
  { frame: 11826, x: 617, y: 542, z: 130, from: [0.949, 0.316], kind: 'blast', force: 0.57 },
  { frame: 11833, x: 619, y: 535, z: 174, from: [0.951, 0.309], kind: 'blast', force: 0.6 },
  { frame: 11997, x: 620, y: 535, z: 169, from: [0.983, 0.182], kind: 'blast', force: 1 }
]
