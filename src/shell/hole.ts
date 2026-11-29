import * as THREE from 'three'
import { HOLE, holeMean, holeMet, holeRegion, meets, onPanelGone, panelBox, type PanelBox } from '../ui/hole'

// The hole in the caption's panel, the part with a picture: which meshes are the arrow's solid parts, how much of each pixel of the panel they cover
// (drawn once more beside each sample of the picture, only while the arrow's box meets the panel's), and on the live site the arrow shown in front of the panel.

const PAGE_WIDE = 1920
// The name of the group the standing figure of the boss page is built in (src/cursor/stand/figure.ts).
const STAND = 'stand'
// The part the arrow's body and arms are tagged with on a page (src/shell/view.ts); its light and its tape carry their own.
const BODY = 'cursor-body'

const stuffOf = (o: THREE.Object3D): THREE.Material[] => {
  const stuff = (o as THREE.Mesh).material as THREE.Material | THREE.Material[] | undefined
  return stuff ? (Array.isArray(stuff) ? stuff : [stuff]) : []
}

const inStand = (o: THREE.Object3D): boolean => {
  for (let p = o.parent; p; p = p.parent) if (p.name === STAND) return true
  return false
}

// A solid part of the arrow: its body, arms, hands, legs and shoes. Its light (flame, glow, ring, smoke, sparks), its shadow and its rim are drawn see-through and are none.
export const solidPart = (o: THREE.Object3D): boolean => {
  if (!(o as THREE.Mesh).isMesh) return false
  const stuff = stuffOf(o)
  if (!stuff.length || stuff.some((s) => s.transparent)) return false
  return o.userData.part === BODY || inStand(o)
}

// The solid parts on show, as the renderer finds them: nothing under a thing that is not shown.
export const solidParts = (root: THREE.Object3D, out: THREE.Mesh[] = []): THREE.Mesh[] => {
  if (!root.visible) return out
  if (solidPart(root)) out.push(root as THREE.Mesh)
  for (const c of root.children) solidParts(c, out)
  return out
}

const m4 = new THREE.Matrix4()
const view = new THREE.Matrix4()
const inst = new THREE.Matrix4()
const v = new THREE.Vector4()
const corners = [0, 1, 2, 3, 4, 5, 6, 7]

// The box round the solid parts in a picture of `width` by `height` pixels, from the corner at the upper left; nothing when there are none.
// A part that reaches behind the camera gives the whole picture.
export const arrowBox = (parts: readonly THREE.Mesh[], camera: THREE.Camera, width: number, height: number): PanelBox | null => {
  let x0 = Infinity
  let y0 = Infinity
  let x1 = -Infinity
  let y1 = -Infinity
  let behind = false
  view.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
  const take = (x: number, y: number, z: number, m: THREE.Matrix4): void => {
    v.set(x, y, z, 1).applyMatrix4(m)
    if (v.w <= 1e-6) {
      behind = true
      return
    }
    const px = (v.x / v.w * 0.5 + 0.5) * width
    const py = (0.5 - v.y / v.w * 0.5) * height
    if (px < x0) x0 = px
    if (px > x1) x1 = px
    if (py < y0) y0 = py
    if (py > y1) y1 = py
  }
  for (const p of parts) {
    const g = p.geometry
    const at = g.getAttribute('position') as THREE.BufferAttribute | undefined
    if (!at) continue
    const many = p as unknown as THREE.InstancedMesh
    if (many.isInstancedMesh) {
      if (!g.boundingBox) g.computeBoundingBox()
      const b = g.boundingBox!
      for (let i = 0; i < many.count; i++) {
        many.getMatrixAt(i, inst)
        m4.multiplyMatrices(view, p.matrixWorld).multiply(inst)
        for (const c of corners) take(c & 1 ? b.max.x : b.min.x, c & 2 ? b.max.y : b.min.y, c & 4 ? b.max.z : b.min.z, m4)
      }
      continue
    }
    m4.multiplyMatrices(view, p.matrixWorld)
    for (let i = 0; i < at.count; i++) take(at.getX(i), at.getY(i), at.getZ(i), m4)
  }
  if (behind) return { x: 0, y: 0, width, height }
  if (x1 < x0) return null
  return { x: x0, y: y0, width: x1 - x0, height: y1 - y0 }
}

export interface HoleCover { x: number; y: number; width: number; height: number; cover: Uint8Array }

interface Drawn { renderer: THREE.WebGLRenderer; width: number; height: number; samplesDone: number }

export class Hole {
  // The panel of the film's frame, in pixels of the 1920 by 1080 page: given by the tool that makes the film's captions. The live site's panel tells its own.
  film: PanelBox | null = null
  // Whether the arrow is shown in front of the live site's panel: off where the picture is read by a tool.
  live = false
  private target: THREE.WebGLRenderTarget | null = null
  private bytes = new Uint8Array(0)
  private mean = new Float32Array(0)
  private region: PanelBox | null = null
  private over: HTMLCanvasElement | null = null
  private pixels: Uint8Array = new Uint8Array(0)
  private queued = false
  private clear = new THREE.Color()
  // How many times the arrow's cover was drawn: 0 while the arrow has not met a panel.
  passes = 0
  // The look ahead: only whether the arrow's box meets the panel's, and no cover is drawn.
  probing = false
  probed = false

  constructor() {
    onPanelGone(() => this.hide())
  }

  // Called before each sample of a picture is drawn, with everything standing where that sample has it.
  sample(e: Drawn, scene: THREE.Scene, camera: THREE.PerspectiveCamera): void {
    const done = e.samplesDone
    if (done === 0) this.region = null
    const panel = this.film ?? panelBox()
    if (!panel) return
    const region = holeRegion(panel, e.width / PAGE_WIDE, e.width, e.height, HOLE.reach + (this.probing ? HOLE.probe.slack : 0))
    if (region.width === 0 || region.height === 0) return
    scene.updateMatrixWorld()
    const parts = solidParts(scene)
    const arrow = parts.length ? arrowBox(parts, camera, e.width, e.height) : null
    if (this.probing) {
      if (arrow && meets(arrow, region)) this.probed = true
      return
    }
    const same = this.region !== null && this.region.x === region.x && this.region.y === region.y && this.region.width === region.width && this.region.height === region.height
    if (!arrow || !meets(arrow, region)) {
      if (same) {
        const keep = done / (done + 1)
        for (let i = 0; i < this.mean.length; i++) this.mean[i] = this.mean[i]! * keep
      } else this.region = null
      if (this.live) this.hide()
      return
    }
    const n = region.width * region.height
    if (this.bytes.length !== n * 4) this.bytes = new Uint8Array(n * 4)
    this.draw(e.renderer, scene, camera, parts, region, e.width, e.height)
    if (!same) {
      if (this.mean.length === n) this.mean.fill(0)
      else this.mean = new Float32Array(n)
      this.region = region
    }
    holeMean(this.mean, this.bytes, same || !this.live ? done : 0)
    if (this.live) this.ask(e)
  }

  private draw(r: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.PerspectiveCamera, parts: readonly THREE.Mesh[], region: PanelBox, width: number, height: number): void {
    const samples = this.live ? HOLE.liveSamples : 0
    if (!this.target || this.target.width !== region.width || this.target.height !== region.height || this.target.samples !== samples) {
      this.target?.dispose()
      this.target = new THREE.WebGLRenderTarget(region.width, region.height, { samples, depthBuffer: true, type: THREE.UnsignedByteType, format: THREE.RGBAFormat, generateMipmaps: false })
    }
    const solid = new Set<THREE.Material>()
    for (const p of parts) for (const s of stuffOf(p)) solid.add(s)
    const quiet: THREE.Material[] = []
    const gone: THREE.Object3D[] = []
    scene.traverse((o) => {
      const stuff = stuffOf(o)
      if (!stuff.length) return
      if (!solidPart(o) && o.visible && stuff.some((s) => ((s as THREE.MeshPhysicalMaterial).transmission ?? 0) > 0)) {
        o.visible = false
        gone.push(o)
        return
      }
      for (const s of stuff) {
        if (!s.colorWrite || solid.has(s)) continue
        s.colorWrite = false
        quiet.push(s)
      }
    })
    const w = camera.view && camera.view.enabled ? { ...camera.view } : null
    const was = { target: r.getRenderTarget(), alpha: r.getClearAlpha(), auto: r.shadowMap.autoUpdate, need: r.shadowMap.needsUpdate, back: scene.background, info: { ...r.info.render } }
    r.getClearColor(this.clear)
    if (w) camera.setViewOffset(w.fullWidth, w.fullHeight, w.offsetX + region.x, w.offsetY + region.y, region.width, region.height)
    else camera.setViewOffset(width, height, region.x, region.y, region.width, region.height)
    r.shadowMap.autoUpdate = false
    r.shadowMap.needsUpdate = false
    scene.background = null
    r.setRenderTarget(this.target)
    r.setClearColor(0x000000, 0)
    r.clear(true, true, true)
    r.render(scene, camera)
    r.setRenderTarget(was.target)
    r.readRenderTargetPixels(this.target, 0, 0, region.width, region.height, this.bytes)
    r.setClearColor(this.clear, was.alpha)
    scene.background = was.back
    r.shadowMap.autoUpdate = was.auto
    r.shadowMap.needsUpdate = was.need
    Object.assign(r.info.render, was.info)
    if (w) camera.setViewOffset(w.fullWidth, w.fullHeight, w.offsetX, w.offsetY, w.width, w.height)
    else camera.clearViewOffset()
    for (const s of quiet) s.colorWrite = true
    for (const o of gone) o.visible = true
    this.passes++
  }

  // The arrow's cover of the panel in the picture drawn last, rows from the top, each pixel 0 to 255; nothing when the arrow did not meet the panel.
  cover(): HoleCover | null {
    const g = this.region
    if (!g) return null
    const out = new Uint8Array(g.width * g.height)
    for (let y = 0; y < g.height; y++) {
      const from = (g.height - 1 - y) * g.width
      for (let x = 0; x < g.width; x++) out[y * g.width + x] = Math.round(this.mean[from + x]!)
    }
    return holeMet(out) ? { ...g, cover: out } : null
  }

  private ask(e: Drawn): void {
    if (this.queued) return
    this.queued = true
    queueMicrotask(() => {
      this.queued = false
      this.show(e)
    })
  }

  private hide(): void {
    if (this.over) this.over.style.display = 'none'
  }

  // After the frame is drawn: the picture's own pixels of the arrow, laid over the panel.
  private show(e: Drawn): void {
    const got = this.cover()
    const canvas = e.renderer.domElement
    if (!got || !panelBox() || typeof document === 'undefined' || canvas.width !== e.width || canvas.height !== e.height) {
      this.hide()
      return
    }
    const n = got.width * got.height
    if (this.pixels.length !== n * 4) this.pixels = new Uint8Array(n * 4)
    const gl = e.renderer.getContext()
    e.renderer.setRenderTarget(null)
    gl.readPixels(got.x, e.height - got.y - got.height, got.width, got.height, gl.RGBA, gl.UNSIGNED_BYTE, this.pixels)
    if (!this.over) {
      const c = document.createElement('canvas')
      c.dataset.captionHole = ''
      c.setAttribute('aria-hidden', 'true')
      c.style.position = 'fixed'
      c.style.zIndex = String(HOLE.layer)
      c.style.pointerEvents = 'none'
      c.style.display = 'none'
      document.body.append(c)
      this.over = c
    }
    const c = this.over
    if (c.width !== got.width || c.height !== got.height) {
      c.width = got.width
      c.height = got.height
    }
    const ctx = c.getContext('2d')
    if (!ctx) {
      this.hide()
      return
    }
    const img = ctx.createImageData(got.width, got.height)
    const to = img.data
    for (let y = 0; y < got.height; y++) {
      const from = (got.height - 1 - y) * got.width * 4
      for (let x = 0; x < got.width; x++) {
        const i = (y * got.width + x) * 4
        to[i] = this.pixels[from + x * 4]!
        to[i + 1] = this.pixels[from + x * 4 + 1]!
        to[i + 2] = this.pixels[from + x * 4 + 2]!
        to[i + 3] = got.cover[y * got.width + x]!
      }
    }
    ctx.putImageData(img, 0, 0)
    const box = canvas.getBoundingClientRect()
    const k = box.width / e.width
    c.style.left = `${box.left + got.x * k}px`
    c.style.top = `${box.top + got.y * k}px`
    c.style.width = `${got.width * k}px`
    c.style.height = `${got.height * k}px`
    c.style.display = 'block'
  }
}

export interface CaptionHoleApi {
  // The panel of the frames drawn from now on, in pixels of the 1920 by 1080 page; nothing for none.
  set(panel: PanelBox | null): void
  // The arrow's cover of that panel in the picture drawn last: its box in pixels of the picture and a byte a pixel, rows from the top, in base64.
  read(): { x: number; y: number; width: number; height: number; cover: string } | null
  // Which of these frames of the film have the arrow's box at that panel's: found without drawing a picture.
  probe(frames: number[], panel: PanelBox): Promise<number[]>
}

export const holeApi = (hole: Hole, probe: (frames: number[], panel: PanelBox) => Promise<number[]>): CaptionHoleApi => ({
  probe,
  set(panel) {
    hole.film = panel
  },
  read() {
    const got = hole.cover()
    if (!got) return null
    let s = ''
    for (let i = 0; i < got.cover.length; i += 32768) s += String.fromCharCode(...got.cover.subarray(i, i + 32768))
    return { x: got.x, y: got.y, width: got.width, height: got.height, cover: btoa(s) }
  }
})

declare global {
  interface Window { captionHole?: CaptionHoleApi }
}
