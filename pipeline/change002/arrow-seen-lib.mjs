// The share of the arrow's own pixels that are seen, for the scene as it stands in the page (a film frame just posed, or the live site after a step).
// The scene is drawn twice with its own stuff into a plain target of the picture's size:
// own: the arrow alone, everything else left out; seen: the same with every solid thing drawn into the depth only, and every see-through thing left out (of the arrow too: its smoke and its marks).
// The page's type keeps itself shown each time the scene's places are worked out, so they are worked out once before the two drawings and not during them.
// Both are drawn only in a box about the arrow's place on the picture (260 px each way at 1920 wide); where the arrow touches the box's edge or is not found, the caller asks again with `whole`.
// A pixel counts where the target's alpha is over zero. share = seen / own. With `words` the page's type is drawn alone too (every mesh of the part `type`: the page draws its lines of type in sheets, so one line cannot be drawn alone) and `gap` is the least distance in pixels from any pixel of the arrow to any pixel of the type (alpha 64 of 255 or more, or any colour over 40), told up to 80; `type` is how many of its pixels lie within 80 of the arrow's box. Where the share is under `under`, rays through up to 24 of the hidden pixels name what stands in front.
// It needs the app on the window, which the site does not give. For a run, and never in a commit, src/main.ts gets two lines:
//   import * as THREE from 'three'            (with the imports)
//   ;(window as unknown as { __h: unknown }).__h = { app, THREE }      (after `const app = new App()`)
// and for the live site, where a quiet step draws nothing, a third, after `window.liveRun = ...`:
//   ;(window as unknown as { __h: { live: () => void } }).__h.live = () => { const p = livePicture(); app.put(p.frame, p.size, p.pose); app.setCamera(p.pose) }
// This function runs in the page: it is handed to page.evaluate whole and reads nothing from this file.
export function seenHere({ under, mask, whole, words }) {
  const { app, THREE } = window.__h
  const r = app.engine.renderer
  const W = app.format.width
  const REACH = Math.round((260 * W) / 1920)
  const H = app.format.height
  const h = window.__h
  h.target ??= new THREE.WebGLRenderTarget(W, H, { depthBuffer: true })
  h.a ??= new Uint8Array(W * H * 4)
  h.b ??= new Uint8Array(W * H * 4)
  const scene = app.view.scene
  const cam = app.camera
  scene.updateMatrixWorld(true)
  const mine = new Set()
  for (const m of app.view.models) m.root.traverse((o) => mine.add(o))
  const drawn = (o) => o.isMesh || o.isPoints || o.isLine || o.isSprite
  const stuff = (o) => (Array.isArray(o.material) ? o.material : [o.material])
  const through = (o) => stuff(o).every((m) => m.transparent || m.depthWrite === false)
  const hidden = []
  const quiet = []
  const hide = (o) => {
    if (!o.visible) return
    hidden.push(o)
    o.visible = false
  }
  const was = { target: r.getRenderTarget(), colour: r.getClearColor(new THREE.Color()), alpha: r.getClearAlpha(), back: scene.background, auto: r.autoClear, world: scene.matrixWorldAutoUpdate, scissor: r.getScissorTest() }
  const others = []
  scene.traverse((o) => {
    if (!drawn(o)) return
    if (mine.has(o)) {
      if (through(o)) hide(o)
    } else others.push(o)
  })
  const at = new THREE.Vector3().setFromMatrixPosition(app.view.models[0].at.matrixWorld).project(cam)
  const span = (c, n) => {
    const lo = Math.max(0, Math.min(n - 1, Math.round(c - REACH)))
    return [lo, Math.max(1, Math.min(n, Math.round(c + REACH)) - lo)]
  }
  let [bx, bw] = whole ? [0, W] : span(((at.x + 1) / 2) * W, W)
  let [by, bh] = whole ? [0, H] : span(((at.y + 1) / 2) * H, H)
  const draw = (into) => {
    r.setRenderTarget(h.target)
    r.setScissorTest(false)
    r.setClearColor(0x000000, 0)
    r.clear(true, true, true)
    h.target.scissor.set(bx, by, bw, bh)
    h.target.scissorTest = true
    r.setRenderTarget(h.target)
    r.render(scene, cam)
    into.fill(0)
    const part = new Uint8Array(bw * bh * 4)
    r.readRenderTargetPixels(h.target, bx, by, bw, bh, part)
    for (let y = 0; y < bh; y++) into.set(part.subarray(y * bw * 4, (y + 1) * bw * 4), ((by + y) * W + bx) * 4)
    h.target.scissorTest = false
  }
  scene.background = null
  scene.matrixWorldAutoUpdate = false
  r.autoClear = false
  const off = others.filter((o) => o.visible)
  for (const o of off) o.visible = false
  draw(h.a)
  for (const o of off) o.visible = true
  const solid = []
  for (const o of others) {
    if (through(o)) hide(o)
    else {
      solid.push(o)
      for (const m of stuff(o)) if (m.colorWrite) {
        quiet.push(m)
        m.colorWrite = false
      }
    }
  }
  draw(h.b)
  let own = 0
  let seen = 0
  let x0 = W, x1 = -1, y0 = H, y1 = -1
  const lost = []
  for (let i = 0, p = 3; i < W * H; i++, p += 4) {
    if (h.a[p] === 0) continue
    own++
    const x = i % W
    const y = H - 1 - ((i / W) | 0)
    if (x < x0) x0 = x
    if (x > x1) x1 = x
    if (y < y0) y0 = y
    if (y > y1) y1 = y
    if (h.b[p] > 0) seen++
    else lost.push(x, y)
  }
  const share = own ? seen / own : null
  let gap = null
  let type = 0
  if (words && own) {
    h.c ??= new Uint8Array(W * H * 4)
    const kept = []
    scene.traverse((o) => {
      if (!drawn(o)) return
      kept.push([o, o.visible])
      o.visible = !mine.has(o) && String(o.userData.part ?? '') === 'type' && (o.visible || hidden.includes(o))
      if (o.visible) for (const m of stuff(o)) m.colorWrite = true
    })
    draw(h.c)
    for (const [o, v] of kept) o.visible = v
    const FAR = 80
    const near = []
    for (let y = Math.max(0, y0 - FAR); y <= Math.min(H - 1, y1 + FAR); y++) for (let x = Math.max(0, x0 - FAR); x <= Math.min(W - 1, x1 + FAR); x++) {
      const p = ((H - 1 - y) * W + x) * 4
      if (h.c[p] > 40 || h.c[p + 1] > 40 || h.c[p + 2] > 40 || h.c[p + 3] >= 64) near.push(x, y)
    }
    type = near.length / 2
    let least = FAR * FAR
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (h.a[((H - 1 - y) * W + x) * 4 + 3] === 0) continue
      for (let j = 0; j < near.length; j += 2) {
        const d = (near[j] - x) * (near[j] - x) + (near[j + 1] - y) * (near[j + 1] - y)
        if (d < least) least = d
      }
    }
    gap = Math.sqrt(least)
  }
  const cut = !whole && own > 0 && (x0 <= bx || x1 >= bx + bw - 1 || H - 1 - y1 <= by || H - 1 - y0 >= by + bh - 1) && (bw < W || bh < H)
  const front = {}
  if (share !== null && share < under) {
    const ray = new THREE.Raycaster()
    const n = Math.min(24, lost.length / 2)
    const able = solid.filter((o) => o.visible && o.isMesh)
    for (let k = 0; k < n; k++) {
      const j = Math.floor(((k + 0.5) / n) * (lost.length / 2)) * 2
      ray.setFromCamera(new THREE.Vector2(((lost[j] + 0.5) / W) * 2 - 1, 1 - ((lost[j + 1] + 0.5) / H) * 2), cam)
      const hit = ray.intersectObjects(able, false)[0]
      const name = hit ? String(hit.object.userData.shape ?? hit.object.userData.part ?? hit.object.name ?? 'unnamed') : 'nothing'
      front[name] = (front[name] ?? 0) + 1
    }
  }
  let picture = null
  if (mask && own) {
    const pad = 40
    const bx = Math.max(0, x0 - pad)
    const by = Math.max(0, y0 - pad)
    const bw = Math.min(W, x1 + pad + 1) - bx
    const bh = Math.min(H, y1 + pad + 1) - by
    const c = document.createElement('canvas')
    c.width = bw
    c.height = bh
    const g = c.getContext('2d')
    const d = g.createImageData(bw, bh)
    for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) {
      const p = ((H - 1 - (by + y)) * W + bx + x) * 4 + 3
      const q = (y * bw + x) * 4
      const o = h.a[p] > 0
      const s = h.b[p] > 0
      d.data[q] = o && !s ? 255 : s ? 255 : 30
      d.data[q + 1] = s ? 255 : 30
      d.data[q + 2] = s ? 255 : 30
      d.data[q + 3] = 255
    }
    g.putImageData(d, 0, 0)
    picture = { url: c.toDataURL('image/png'), x: bx, y: by }
  }
  for (const m of quiet) m.colorWrite = true
  for (const o of hidden) o.visible = true
  scene.background = was.back
  scene.matrixWorldAutoUpdate = was.world
  r.autoClear = was.auto
  r.setClearColor(was.colour, was.alpha)
  r.setRenderTarget(was.target)
  r.setScissorTest(was.scissor)
  return { own, seen, share, box: own ? [x0, y0, x1, y1] : null, front, picture, cut, gap, type }
}

export const hooked = (page) => page.evaluate(() => Boolean(window.__h))
export const HOOK = 'The app is not on the window: add the two lines named at the top of pipeline/change002/arrow-seen-lib.mjs to src/main.ts for the run'
