// THE WHITE FIELD UNDER THE PIPE (the lead's order 681; the pinball director's brief of 3:47 AM MT Dec 4 and his ruling T52 a). A ROUGH STAND-IN, named to
// Brandon as his to strike: take this one file out (or set the switch `pageField` off) and the scene draws as it did before.
//
// WHY: the scene hands back to Thursday's film on `out`, where he rides in the glass pipe over the WHITE PAGE. The scene has no page: where the page will
// be it drew near black. This is one flat field of one white in the scene's world, outside and under the table, where the page will be.
//
// WHAT IT IS NOT: no card, no line, no word, no number, no sign, no shadow, no edge line, no shade and no fade of its own. It takes no light and throws
// none. It is drawn from the name `shot5.6` to `out` and on no frame before: that view is entered by a cut (T52 a), so nothing pops.
//
// THE WHITE IS READ, NOT BUILT: `READ` below is the page's white of Thursday's played frame 5334 (drawn as the film's frame after the scene's last, sha256
// 4452b4b37fcbe232...), the median of the patch 100 to 300 across and 200 to 300 down of the 960 by 540 frame: the page beside the pipe, at his row.
// `SENT` is what the field is given so that the finished picture (after the exposure, the tone curve, the grade) shows `READ` in that patch.
import * as THREE from 'three'
import type { PartMaker } from '../../../real/types'
import type { DrawList, Shape } from '../../../stage/types'
import { BALL, LAST_Y, PAGE_BALLS } from '../../../table/layout'
import { at as frameAt, has } from '../clock'
import * as switches from '../switches'

export const PART = 'pinball-page-field'
// The page's white on Thursday's 5334, levels of 255: red, green, blue.
export const READ: readonly [number, number, number] = [224, 220, 215]
// What the field is given (linear light, before the picture's finish) to show READ. Found by drawing and measuring; see the head of this file.
export const SENT: readonly [number, number, number] = [0.745, 0.719, 0.678]
// Where it lies, in balls: where the page will be. From the table's last edge to the page's end, from the page's left edge to its right one (the page is
// 1920 pixels wide), and how far under the page's face.
// `deep` is how far under the page's face it lies ON THE LAST FRAME, the join to Thursday: order 681's, never changed (what is drawn there is what was drawn).
// `pipe` and `rise` (ruling T99 c: he is read in the pipe, and the field's level at the join is not changed on the last frame by any cell): in the pipe
// his middle rides at the page's face and his rail half a ball under it, so a field just under the face cut his glass and the pipe in half and hid his arrow
// (pin_s05, measured). While he is in the pipe the field lies under the pipe's underside, `pipe` of a ball under the face (0.62 held on pin_s05's draw); over
// the scene's last `rise` frames, where he is over the drain's ring and no longer over the white, it comes up to `deep` and is there on the last frame.
// One flat white that takes no light: its level in the picture is the same at any depth; only its edge moves.
export const FIELD = { left: 0, right: 1920 / BALL, top: LAST_Y, bottom: PAGE_BALLS, deep: 0.02, pipe: 0.62, rise: 4 }
// The first name it is drawn on, and the name it ends before.
export const FROM = 'shot5.6'
export const UNTIL = 'out'

const on = (): boolean => (switches as Record<string, unknown>).pageField !== false
/** Is the field drawn on the scene's frame n. */
export const fieldShown = (n: number): boolean => on() && has(FROM) && n >= frameAt(FROM) && n < frameAt(UNTIL)

/** How far under the page's face the field lies on the scene's frame n, in balls: `pipe` until `rise` frames before the last, `deep` on the last. */
export const deepAt = (n: number): number => {
  const t = Math.min(1, Math.max(0, (n - (frameAt(UNTIL) - 1 - FIELD.rise)) / FIELD.rise))
  const k = t * t * (3 - 2 * t)
  // Exact at both ends: the last frame's depth is the built one to the last figure.
  return FIELD.pipe * (1 - k) + FIELD.deep * k
}
/** THE WHITE FIELD for the scene's frame n, pushed on the draw list: nothing before `shot5.6`, the one flat field from it to `out`. A plain function of n. */
export function pageField(out: DrawList, n: number): void {
  if (!fieldShown(n)) return
  const f = FIELD
  out.push({ id: `${PART}.field`, part: PART, kind: 'box', x: f.left * BALL, y: f.top * BALL, w: (f.right - f.left) * BALL, h: (f.bottom - f.top) * BALL, z0: -deepAt(n) * BALL, z1: -deepAt(n) * BALL, tone: 'light' })
}

const maker: PartMaker = {
  key(s: Shape): string | null {
    return `field:${Math.round(s.w)}:${Math.round(s.h)}`
  },
  make(s: Shape): THREE.Object3D {
    // One flat colour that no light, fog or tone of the scene changes; it throws and takes no shadow.
    const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(SENT[0], SENT[1], SENT[2]), fog: false })
    const o = new THREE.Mesh(new THREE.PlaneGeometry(s.w, s.h), m)
    o.castShadow = false
    o.receiveShadow = false
    return o
  },
  drop(o: THREE.Object3D): void {
    const m = o as THREE.Mesh
    m.geometry.dispose()
    ;(m.material as THREE.Material).dispose()
  }
}
/** The scene's own real part: the shape this file pushes with the part `pinball-page-field` is made here. */
export const parts: Record<string, PartMaker> = { [PART]: maker }
