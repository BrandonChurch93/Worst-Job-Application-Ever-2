import * as THREE from 'three'
import { lookKit } from '../../boss/look1/kit'
import type { PartMaker, RealContext } from '../../real/types'
import type { DrawList, Shape } from '../../stage/types'
import { plan53 } from './clock/now'
import { FOLDERS, atOf, newAtOf } from './contract'
import { parts as bodies } from './kit/machine-beating'
import { PART as OLD_BODY, type Machine, type MachinePose } from './kit/machine-stand'

// WIRING'S ONE MACHINE OF THE SECOND PLAN (the cut of 53 bars). Scratch, unread.
// Left to themselves the two cuts' cells push two bodies by turns (the carried bars the 55-bar cut's, the new bars the new count's), and the view makes
// a body anew each time one comes back on the list. Here the scene keeps ONE body for the whole of the second plan: made once on the scene's first
// frame, on the list on every frame (hidden on a frame where no table shows a machine, so the view never lets it go), and posed on each frame by the
// table that rules it: the cell of the n folder if there is one, else the cell of the 55-bar cut that is carried there.
// The body is made and let go by the maker of the new count's body, as it stands in its owner's file; no pose is made here, each is its cell's own.
// Nothing here is made or asked while the 55-bar cut plays.

const NEW_BODY = 'fight-machine-53'
export const ONE = 'fight-machine-one-53'
const maker = bodies[NEW_BODY]
if (!maker) throw new Error(`the new count's kit makes no part "${NEW_BODY}"`)

const NEW = import.meta.glob<{ pose?: MachinePose }>('./n*/machine.ts', { eager: true })
const OLD = import.meta.glob<{ pose?: MachinePose }>('./s*/machine.ts', { eager: true })

// Whose pose rules a scene frame of the second plan, and the frame that pose is asked with: the same choice, layer for layer, as the scene makes.
const ruling = (scene: number): { pose: MachinePose; n: number } | null => {
  const at = newAtOf(scene)
  const mine = NEW[`./${FOLDERS[at.seq]}/machine.ts`]
  if (mine) return mine.pose ? { pose: mine.pose, n: at.n } : null
  const t = plan53.today(scene)
  if (!t) return null
  const old = atOf(t.frame)
  const cell = OLD[`./${FOLDERS[old.seq]}/machine.ts`]
  return cell?.pose ? { pose: cell.pose, n: old.n } : null
}

// What the look's bodies share (its one set of stuffs), as numbers: a body leaves them as its last pose set them, and the next body made takes what
// it finds for its own. The one body notes them before it is made and puts them back when the view lets it go, so the page after finds them untouched.
type Kept = { m: THREE.Material; colours: [THREE.Color, THREE.Color][]; numbers: [string, number][] }
const NUMBERS = ['metalness', 'roughness', 'envMapIntensity', 'clearcoat', 'clearcoatRoughness', 'specularIntensity', 'emissiveIntensity', 'opacity'] as const
const stuffs = (): THREE.Material[] => [...new Set(Object.values(lookKit() as unknown as Record<string, unknown>).flat().filter((x): x is THREE.Material => x instanceof THREE.Material))]
const noted = (): Kept[] => stuffs().map((m) => {
  const r = m as unknown as Record<string, unknown>
  return {
    m,
    colours: Object.values(r).filter((v): v is THREE.Color => v instanceof THREE.Color).map((c) => [c, c.clone()] as [THREE.Color, THREE.Color]),
    numbers: NUMBERS.filter((k) => typeof r[k] === 'number').map((k) => [k, r[k] as number] as [string, number])
  }
})
const putBack = (kept: readonly Kept[]): void => {
  for (const k of kept) {
    for (const [c, was] of k.colours) c.copy(was)
    for (const [name, was] of k.numbers) (k.m as unknown as Record<string, number>)[name] = was
  }
}

const one: PartMaker = {
  key: (s: Shape): string | null => (s.kind === 'anchor' ? ONE : ''),
  make(s: Shape, ctx: RealContext): THREE.Object3D {
    const found = noted()
    const o = maker.make(s, ctx)
    o.userData.found = found
    return o
  },
  pose(o: THREE.Object3D, s: Shape, ctx: RealContext): void {
    const m = o.userData.machine as Machine, scene = s.v?.[0], shown = (s.v?.[1] ?? 0) >= 0.5
    const rules = shown && scene !== undefined ? ruling(scene) : null
    m.group.position.set(0, 0, 0)
    m.group.rotation.set(0, 0, 0)
    m.group.scale.set(1, 1, 1)
    m.group.visible = rules !== null
    if (rules) rules.pose(rules.n, m, ctx.light)
  },
  drop(o: THREE.Object3D): void {
    maker.drop?.(o)
    putBack((o.userData.found as Kept[] | undefined) ?? [])
  }
}
export const parts: Record<string, PartMaker> = { [ONE]: one }

// The scene's hand in it. `from` is where the machine layer's shapes begin on the frame's list: the body the layer pushed (of either cut) gives its
// place on the list to the one body, shown; a frame on which the layer pushed no body gets the one body behind the layer's shapes, hidden.
export function oneBody(list: DrawList, from: number, scene: number): void {
  const shape = (shown: number): Shape => ({ id: ONE, part: ONE, kind: 'anchor', x: 0, y: 0, w: 1920, h: 1080, z0: 0, z1: 0, tone: 'dark', v: [scene, shown] })
  for (let i = from; i < list.length; i++) {
    const p = list[i]!.part
    if (p === NEW_BODY || p === OLD_BODY) { list[i] = shape(1); return }
  }
  list.push(shape(0))
}
