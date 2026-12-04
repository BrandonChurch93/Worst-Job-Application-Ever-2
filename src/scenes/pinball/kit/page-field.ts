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
// `deep` is how far under the page's face its EDGE lies, on every frame: order 681's. The page's edges stand where that order built them.
// A TRAY (rulings T99 c, g, h): in the pipe his middle rides at the page's face and his rail half a ball under it, so a flat field just under the face cut
// his glass and the pipe in half and hid his arrow (pin_s05, measured). The field is a tray, the same on every frame: its rim, `rim` of a ball wide on all
// four edges, at `deep`; its floor inside the rim under the pipe's underside, `pipe` of a ball under the face (0.62 held on pin_s05's draw); four walls
// between. Rim, walls and floor are the one flat white that takes no light, so the step is not seen: the white's level and the page's edges are as built,
// and what changes in the picture lies inside his glass and the pipe.
export const FIELD = { left: 0, right: 1920 / BALL, top: LAST_Y, bottom: PAGE_BALLS, deep: 0.02, pipe: 0.62, rim: 0.5 }
// The first name it is drawn on, and the name it ends before.
export const FROM = 'shot5.6'
export const UNTIL = 'out'

const on = (): boolean => (switches as Record<string, unknown>).pageField !== false
/** Is the field drawn on the scene's frame n. */
export const fieldShown = (n: number): boolean => on() && has(FROM) && n >= frameAt(FROM) && n < frameAt(UNTIL)

/** THE WHITE FIELD for the scene's frame n, pushed on the draw list: nothing before `shot5.6`, the one field from it to `out`, the same on every frame. */
export function pageField(out: DrawList, n: number): void {
  if (!fieldShown(n)) return
  const f = FIELD
  out.push({ id: `${PART}.field`, part: PART, kind: 'box', x: f.left * BALL, y: f.top * BALL, w: (f.right - f.left) * BALL, h: (f.bottom - f.top) * BALL, z0: -f.deep * BALL, z1: -f.deep * BALL, tone: 'light' })
}

const maker: PartMaker = {
  key(s: Shape): string | null {
    return `field:${Math.round(s.w)}:${Math.round(s.h)}`
  },
  make(s: Shape): THREE.Object3D {
    // One flat colour that no light, fog or tone of the scene changes; it throws and takes no shadow. Seen from either side: the walls face inward.
    const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(SENT[0], SENT[1], SENT[2]), fog: false, side: THREE.DoubleSide })
    // A TRAY in one piece: the rim at the shape's own depth (its four outer corners are the flat field's own corners, so the page's edges are drawn
    // from the same four points as before), four walls down from the rim's inner edge, and the floor.
    const r = FIELD.rim * BALL
    const d = (FIELD.pipe - FIELD.deep) * BALL
    const W = s.w / 2
    const H = s.h / 2
    const ring = (w: number, h: number, z: number): number[][] => [[-w, -h, z], [w, -h, z], [w, h, z], [-w, h, z]]
    const points = [...ring(W, H, 0), ...ring(W - r, H - r, 0), ...ring(W - r, H - r, -d)]
    const faces: number[] = []
    const quad = (a: number, b: number, c: number, e: number): void => { faces.push(a, b, c, a, c, e) }
    for (let i = 0; i < 4; i++) {
      const k = (i + 1) % 4
      quad(i, k, 4 + k, 4 + i)
      quad(4 + i, 4 + k, 8 + k, 8 + i)
    }
    quad(8, 9, 10, 11)
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(points.flat(), 3))
    g.setIndex(faces)
    const o = new THREE.Mesh(g, m)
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
