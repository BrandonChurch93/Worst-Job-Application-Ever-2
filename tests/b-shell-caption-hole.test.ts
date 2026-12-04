import { readFileSync } from 'node:fs'
import * as THREE from 'three'
import { describe, expect, it, vi } from 'vitest'
import { arrowBox, Hole, solidPart, solidParts } from '../src/shell/hole'
import { HOLE, holeAlpha, holed, holeFilter, holeMean, holeMet, holeRegion, meets, panelBox, setPanelBox } from '../src/ui/hole'
import { makeCaption } from '../src/ui/said'

const mesh = (stuff: THREE.Material, part?: string): THREE.Mesh => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(40, 40, 4), stuff)
  if (part) m.userData.part = part
  return m
}

// A room with an arrow on a page and one standing: its body, its light, a sheet behind it.
const room = () => {
  const scene = new THREE.Scene()
  const body = mesh(new THREE.MeshStandardMaterial(), 'cursor-body')
  const flame = mesh(new THREE.MeshBasicMaterial({ transparent: true }), 'cursor-effects')
  const tape = mesh(new THREE.MeshStandardMaterial(), 'cursor-damage')
  const faded = mesh(new THREE.MeshStandardMaterial({ transparent: true }), 'cursor-body')
  const sheet = mesh(new THREE.MeshStandardMaterial(), 'shell')
  const stand = new THREE.Group()
  stand.name = 'stand'
  const plane = new THREE.Group()
  const leg = mesh(new THREE.MeshPhysicalMaterial())
  const rim = mesh(new THREE.ShaderMaterial({ transparent: true }))
  leg.add(rim)
  plane.add(leg)
  stand.add(plane)
  const smoke = mesh(new THREE.MeshBasicMaterial({ transparent: true }))
  scene.add(body, flame, tape, faded, sheet, stand, smoke)
  const camera = new THREE.PerspectiveCamera(40, 16 / 9, 1, 5000)
  camera.position.set(0, 0, 1000)
  camera.updateMatrixWorld()
  scene.updateMatrixWorld()
  return { scene, camera, body, flame, tape, faded, sheet, leg, rim, smoke, stand }
}

// A renderer that draws nothing and tells what it was asked: which stuff wrote colour when the cover was drawn, and where the camera looked.
const teller = (cover: (x: number, y: number) => number) => {
  const seen = { renders: 0, wrote: [] as THREE.Material[], view: null as null | Record<string, number | boolean>, back: 'unset' as unknown, shadows: [] as boolean[], target: null as unknown }
  let target: unknown = 'the picture'
  const r = {
    domElement: { width: 1920, height: 1080 },
    shadowMap: { autoUpdate: true, needsUpdate: true },
    info: { render: { calls: 7, triangles: 70, points: 0, lines: 0, frame: 3 } },
    getRenderTarget: () => target,
    setRenderTarget: (t: unknown) => { target = t },
    getClearAlpha: () => 1,
    getClearColor: (c: THREE.Color) => c.set(0x112233),
    setClearColor: () => undefined,
    clear: () => undefined,
    render(scene: THREE.Scene, camera: THREE.PerspectiveCamera) {
      seen.renders++
      seen.target = target
      seen.back = scene.background
      seen.view = { ...camera.view! }
      seen.shadows = [r.shadowMap.autoUpdate, r.shadowMap.needsUpdate]
      scene.traverse((o) => {
        const s = (o as THREE.Mesh).material as THREE.Material | undefined
        if (s && s.colorWrite) seen.wrote.push(s)
      })
      r.info.render.calls += 5
    },
    readRenderTargetPixels(_t: unknown, _x: number, _y: number, w: number, h: number, to: Uint8Array) {
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) to[(y * w + x) * 4 + 3] = cover(x, h - 1 - y)
    }
  }
  return { r: r as unknown as THREE.WebGLRenderer, raw: r, seen }
}

describe('the hole in the caption\'s panel', () => {
  it('counts the arrow\'s body, arms, legs and shoes as solid, and its light, its tape, its rim and everything else not', () => {
    const a = room()
    expect(solidPart(a.body)).toBe(true)
    expect(solidPart(a.leg)).toBe(true)
    for (const o of [a.flame, a.tape, a.faded, a.sheet, a.rim, a.smoke, a.stand]) expect(solidPart(o)).toBe(false)
    expect(solidParts(a.scene)).toEqual([a.body, a.leg])
    a.stand.visible = false
    expect(solidParts(a.scene)).toEqual([a.body])
  })

  it('finds the box of the solid parts in the picture and whether it meets the panel\'s', () => {
    const a = room()
    a.body.position.set(100, 50, 0)
    a.scene.updateMatrixWorld()
    const box = arrowBox([a.body], a.camera, 1920, 1080)!
    const px = 540 / (1000 * Math.tan((20 * Math.PI) / 180))
    expect(box.x + box.width / 2).toBeCloseTo(960 + 100 * px, 0)
    expect(box.y + box.height / 2).toBeCloseTo(540 - 50 * px, 0)
    expect(box.width).toBeGreaterThan(40 * px - 1)
    expect(box.width).toBeLessThan(40 * px + 2)
    expect(arrowBox([], a.camera, 1920, 1080)).toBeNull()
    expect(meets(box, { x: box.x + box.width - 1, y: box.y, width: 10, height: 10 })).toBe(true)
    expect(meets(box, { x: box.x + box.width, y: box.y, width: 10, height: 10 })).toBe(false)
    expect(holeRegion({ x: 828.4, y: 766, width: 263.2, height: 62 }, 1, 1920, 1080)).toEqual({ x: 804, y: 742, width: 312, height: 110 })
    expect(holeRegion({ x: 828.4, y: 1040, width: 263.2, height: 62 }, 0.5, 960, 540)).toEqual({ x: 402, y: 508, width: 156, height: 32 })
  })

  it('draws nothing while there is no panel, and nothing while the arrow\'s box does not meet the panel\'s', () => {
    const a = room()
    const t = teller(() => 255)
    const hole = new Hole()
    setPanelBox(null)
    hole.sample({ renderer: t.r, width: 1920, height: 1080, samplesDone: 0 }, a.scene, a.camera)
    hole.film = { x: 100, y: 900, width: 200, height: 60 }
    hole.sample({ renderer: t.r, width: 1920, height: 1080, samplesDone: 0 }, a.scene, a.camera)
    expect(t.seen.renders).toBe(0)
    expect(hole.passes).toBe(0)
    expect(hole.cover()).toBeNull()
  })

  it('draws the arrow\'s solid parts alone where they meet the panel, and leaves the room as it was', () => {
    const a = room()
    a.scene.background = new THREE.Color(0x445566)
    const back = a.scene.background
    a.camera.setViewOffset(1920, 1080, 0.25, -0.25, 1920, 1080)
    const t = teller((x, y) => (x < 10 && y < 4 ? 255 : 0))
    const hole = new Hole()
    hole.film = { x: 900, y: 500, width: 120, height: 60 }
    hole.sample({ renderer: t.r, width: 1920, height: 1080, samplesDone: 0 }, a.scene, a.camera)
    expect(t.seen.renders).toBe(1)
    expect(new Set(t.seen.wrote)).toEqual(new Set([a.body.material, a.leg.material]))
    expect(t.seen.back).toBeNull()
    expect(t.seen.shadows).toEqual([false, false])
    expect(t.seen.view).toMatchObject({ fullWidth: 1920, fullHeight: 1080, offsetX: 876.25, offsetY: 475.75, width: 168, height: 108 })
    expect(a.scene.background).toBe(back)
    expect(a.camera.view).toMatchObject({ enabled: true, offsetX: 0.25, offsetY: -0.25, width: 1920, height: 1080 })
    expect(t.raw.shadowMap).toEqual({ autoUpdate: true, needsUpdate: true })
    expect(t.raw.info.render.calls).toBe(7)
    expect(t.raw.getRenderTarget()).toBe('the picture')
    a.scene.traverse((o) => {
      const s = (o as THREE.Mesh).material as THREE.Material | undefined
      if (s) expect(s.colorWrite).toBe(true)
    })
    const got = hole.cover()!
    expect([got.x, got.y, got.width, got.height]).toEqual([876, 476, 168, 108])
    expect(got.cover[0]).toBe(255)
    expect(got.cover[3 * 168 + 9]).toBe(255)
    expect(got.cover[4 * 168]).toBe(0)
    expect(got.cover[10]).toBe(0)
  })

  it('is the mean of the picture\'s samples: a sample on which the arrow has left counts as none', () => {
    const a = room()
    const t = teller(() => 255)
    const hole = new Hole()
    hole.film = { x: 900, y: 500, width: 120, height: 60 }
    const e = (samplesDone: number) => ({ renderer: t.r, width: 1920, height: 1080, samplesDone })
    hole.sample(e(0), a.scene, a.camera)
    hole.sample(e(1), a.scene, a.camera)
    a.body.position.set(900, 0, 0)
    a.leg.position.set(900, 0, 0)
    a.scene.updateMatrixWorld()
    hole.sample(e(2), a.scene, a.camera)
    hole.sample(e(3), a.scene, a.camera)
    expect(hole.passes).toBe(2)
    expect(hole.cover()!.cover[0]).toBe(128)
    hole.sample(e(0), a.scene, a.camera)
    expect(hole.cover()).toBeNull()
    const mean = new Float32Array(2)
    holeMean(mean, new Uint8Array([0, 0, 0, 200, 0, 0, 0, 100]), 3)
    expect([...mean]).toEqual([50, 25])
  })

  it('leaves the panel solid where the arrow is not, clear where it is, and part of it on the arrow\'s edge', () => {
    expect(holeAlpha(247, 0)).toBe(247)
    expect(holeAlpha(247, 255)).toBe(0)
    expect(holeAlpha(255, 128)).toBe(127)
    expect(holeMet([0, 0, 0])).toBe(false)
    expect(holeMet([0, HOLE.least, 0])).toBe(true)
  })

  it('lays the live site\'s arrow one layer above the panel, whichever of the two came on the page first', () => {
    const panel = /st\.zIndex = '(\d+)'/.exec(readFileSync('src/ui/said.ts', 'utf8'))
    expect(panel).not.toBeNull()
    expect(HOLE.layer).toBe(Number(panel![1]) + 1)
    expect(readFileSync('src/shell/hole.ts', 'utf8')).toContain('c.style.zIndex = String(HOLE.layer)')
  })

  it('tells the hole when the panel goes', () => {
    setPanelBox({ x: 1, y: 2, width: 3, height: 4 })
    expect(panelBox()).toEqual({ x: 1, y: 2, width: 3, height: 4 })
    setPanelBox(null)
    expect(panelBox()).toBeNull()
  })

  it('gives the shout no hole: a loud line tells no panel on the live site, and the film\'s tool passes a loud phrase by', () => {
    expect(holed({})).toBe(true)
    expect(holed({ loud: false })).toBe(true)
    expect(holed({ loud: true })).toBe(false)
    const frames: (() => void)[] = []
    const el: any = { style: {}, dataset: {}, textContent: '', getBoundingClientRect: () => ({ left: 400, top: 100, width: 300, height: 80 }) }
    const picture = { getBoundingClientRect: () => ({ left: 0, top: 0, width: 960, height: 540 }) }
    vi.stubGlobal('document', { body: { append: () => undefined }, createElement: () => el, querySelector: () => picture })
    vi.stubGlobal('window', { innerWidth: 960, innerHeight: 540, requestAnimationFrame: (fn: () => void) => { frames.push(fn); return frames.length } })
    try {
      const src = { now: 0, lines: [{ id: 'line.plain', words: 'They turn back.', start: 1, end: 2 }, { id: 'line.shout', words: 'I have five years', start: 3, end: 4, loud: true, step: { k: 1, n: 3 }, whole: 'I have five years of experience' }, { id: 'line.loud', words: 'Loud', start: 5, end: 6, loud: true }] }
      const c = makeCaption(() => src)!
      c.wake()
      const at = (now: number) => {
        src.now = now
        frames.shift()!()
        return panelBox()
      }
      expect(at(0.5)).toBeNull()
      expect(at(1.5)).toEqual({ x: 800, y: 200, width: 600, height: 160 })
      expect(at(2.5)).toBeNull()
      expect(at(3.5)).toBeNull()
      expect(el.style.display).toBe('block')
      expect(at(4.5)).toBeNull()
      expect(at(5.5)).toBeNull()
      expect(el.style.display).toBe('block')
    } finally {
      vi.unstubAllGlobals()
      setPanelBox(null)
    }
    expect(readFileSync('pipeline/change002/shell-film-captions.mjs', 'utf8')).toContain('if (!frames.length || !hole.holed(x)) continue')
  })

  it('lays the film\'s captions as before where there is no hole, and a frame\'s own picture in the phrase\'s place where there is one', () => {
    const phrases = [{ first: 10, last: 20 }, { first: 30, last: 40 }]
    const old = phrases.map((x, i) => `[${i === 0 ? '0:v' : `v${i}`}][${i + 1}:v]overlay=0:0:enable='between(n,${x.first},${x.last})'[v${i + 1}]`).join(';')
    expect(holeFilter(phrases, [])).toBe(old)
    const f = holeFilter(phrases, [{ phrase: 1, frame: 33 }, { phrase: 1, frame: 34 }, { phrase: 1, frame: 40 }])
    expect(f).toBe("[0:v][1:v]overlay=0:0:enable='between(n,10,20)'[v1];[v1][2:v]overlay=0:0:enable='between(n,30,32)+between(n,35,39)'[v2];[v2][3:v]overlay=0:0:enable='eq(n,33)'[v3];[v3][4:v]overlay=0:0:enable='eq(n,34)'[v4];[v4][5:v]overlay=0:0:enable='eq(n,40)'[v5]")
    expect(holeFilter([{ first: 5, last: 6 }], [{ phrase: 0, frame: 5 }, { phrase: 0, frame: 6 }])).toBe("[0:v][1:v]overlay=0:0:enable='0'[v1];[v1][2:v]overlay=0:0:enable='eq(n,5)'[v2];[v2][3:v]overlay=0:0:enable='eq(n,6)'[v3]")
  })
})
