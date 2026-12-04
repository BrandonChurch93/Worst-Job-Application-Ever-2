import * as THREE from 'three'
import { hash01 } from '../../../core/random'
import type { RealContext } from '../../../real/types'
import { fx, GLOW, overlay } from './turret-fx'
import { SOLO, soloBare } from '../solo'
import { DECK, seats } from '../keyboard'

// What the film's one-field step 1 (change note 012, items 6 and 10) adds to a turret: a shot with a long flash, smoke at the muzzle and a rocked body, and the turret blown up: a burst, a ball of fire, sparks, a thrown barrel, a charred and tilted dome, and smoke that stays.
// The red of a gun's light, in linear light
const SIGHT_RED: [number, number, number] = [0.9, 0.012, 0.008]
const SIGHT_CORE: [number, number, number] = [1, 0.62, 0.5]

export const SHOT = { flash: 0.05, size: [170, 210] as [number, number], power: 2.5, smoke: 3, smokeFrom: 0.045, smokeSeconds: 0.3, smokeDark: 0.8, lobe: [3, 14] as [number, number], thin: 0.85, wane: 0.5, tip: [0.36, 0.05, 0.008] as [number, number, number], end: [0.085, 0.085, 0.095] as [number, number, number], drift: 3, rise: 10, grow: [18, 78] as [number, number], wordBy: 0.4, rock: 0.085, light: 1.9, reach: 380,
  // The flash at the muzzle is no star with rays (the critic and the Builder, December 2, 8:00 AM MT): a short blunt body of fire along the barrel, its root at the muzzle, tongues of unlike length, another of the three bodies on each of its frames.
  // It is painted, not added as light, so that it is no whiter than a burst where it lies over a key's word. `px` is its longest tongue on each of its film frames, `wide` its width as a share of that, `strong` how solid it is on each, `heart` and `heartWide` the px along and across of its hot middle at the muzzle on each (on the third an ember), `heartTone` the tint that keeps that middle yellow and `tone` the one that lifts the tongues from orange toward yellow, so that they are seen on the orange of Enter.
  body: { px: [150, 84, 34] as [number, number, number], wide: 0.8, strong: [1, 0.92, 0.6] as [number, number, number], from: 2, heart: [112, 58, 18] as [number, number, number], heartWide: [58, 36, 14] as [number, number, number], heartTone: [1, 0.86, 0.5] as [number, number, number], tone: [1.3, 1.25, 1] as [number, number, number],
    // (`word`: the letters of a spared word as drawn, `half` px to each side for a letter and `char` px a letter for a word, `up` px above the cap's middle and `down` below; `body`: the fire's half width as a share of its length times `wide`)
    word: { half: 12, char: 5.6, up: 8, down: 14, by: 11, thin: 0.5, aside: 22, behind: 10, body: 0.3, lift: 0.014, drop: { by: 9, thin: 0.6, aside: 14, reach: 1.4, grow: 45, young: 60 } } } }
export const WRECK = {
  burst: 0.034, burstSize: [130, 230] as [number, number], burstPower: 1.5,
  fire: 0.6, fireSize: [230, 400] as [number, number], fireHot: 0.1, roll: 0.72, heart: 0.46, fireOut: 26,
  pieces: [[-74, -58], [-82, 62], [34, 122], [-36, 134], [60, -66]] as [number, number][], pieceAir: [0.3, 0.5] as [number, number], pieceHigh: [70, 170] as [number, number],
  sparks: 34, sparkSeconds: [0.075, 0.135] as [number, number], sparkSpeed: [700, 1900] as [number, number], sparkUp: [200, 700] as [number, number], pull: 2300, sparkWide: 2.6, sparkLong: [12, 30] as [number, number],
  sparkYoung: [1.7, 1.35, 0.6] as [number, number, number], sparkOld: [0.5, 0.07, 0.01] as [number, number, number],
  smoke: 14, smokeEvery: 1.7, smokeRush: 0.9, smokeWarm: 0.2, smokeThin: [0.5, 1.2, 0.7] as [number, number, number], smokeTurn: 1.5, smokeSize: [64, 190] as [number, number], smokeRise: 260, smokeDrift: 70, smokeLean: 230, smokeTone: [0.022, 0.2] as [number, number], smokeStrong: 1.6, smokeLeft: 0.62, smokeDark: 0.92,
  hop: 30, hopSeconds: 0.34, tilt: [0.36, -0.3] as [number, number], sink: 7,
  throw: 0.4, to: [8, 116] as [number, number], high: 110, turns: 1.5, yaw: 0.22, lie: 13,
  ember: 0.5, light: 0.3, reach: 420, char: 0.15, scorch: 250, scorchDark: 0.85,
  // The wreck: soot on the plate in a ragged fan, the ring torn open on one side and its torn piece bent up, the dome dull and split
  soot: 330, sootReach: [62, 112] as [number, number], sootDark: 0.9, tear: [0.5, 0.95] as [number, number], flap: 0.62, split: 0.8
}

const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v))
const smooth = (t: number): number => {
  const u = Math.min(1, Math.max(0, t))
  return u * u * (3 - 2 * u)
}
const m4 = new THREE.Matrix4()
const q4 = new THREE.Quaternion()
const v3 = new THREE.Vector3()
const w3 = new THREE.Vector3()
const axis = new THREE.Vector3()
const qb = new THREE.Quaternion()
const qz = new THREE.Quaternion()
const qf = new THREE.Quaternion()
const e3 = new THREE.Euler()
// The barrel's own line under the top of the dome, and how far along it its middle lies.
const AXIS = -21
const MIDDLE = 92
// The middle of the hatch's ring from its centre
const TURRET_RIM = 60

export interface SoloData {
  sight: THREE.Mesh[]
  spot: THREE.Mesh[]
  lamp: THREE.Mesh
  muzzleX: number
  flash2: THREE.Mesh
  flash2Material: THREE.MeshBasicMaterial
  flare: THREE.Mesh[]
  flareFire: THREE.MeshBasicMaterial[]
  flareHeart: THREE.Mesh
  flareHeartMaterial: THREE.MeshBasicMaterial
  muzzle: THREE.Mesh[]
  muzzleMaterials: THREE.MeshBasicMaterial[]
  burst: THREE.Mesh
  burstMaterial: THREE.MeshBasicMaterial
  fire: THREE.Mesh
  fireMaterial: THREE.MeshBasicMaterial
  core: THREE.Mesh
  heart: THREE.Mesh
  heartMaterial: THREE.MeshBasicMaterial
  coreMaterial: THREE.MeshBasicMaterial
  sparks: THREE.InstancedMesh
  sparkMaterial: THREE.MeshBasicMaterial
  smoke: THREE.Mesh[]
  smokeMaterials: THREE.MeshBasicMaterial[]
  scorch: THREE.Mesh
  scorchMaterial: THREE.MeshBasicMaterial
  pieces: THREE.InstancedMesh
  pieceMaterial: THREE.MeshStandardMaterial
  soot: THREE.Mesh
  sootMaterial: THREE.MeshBasicMaterial
  tear: THREE.Mesh
  flap: THREE.Mesh
  split: THREE.Mesh
  splitMaterial: THREE.MeshBasicMaterial
  owned: (THREE.BufferGeometry | THREE.Material)[]
  spark: THREE.Color
}

// Whether a round thing `r` px in radius at a place of the page lies on the word of M, Enter or Backspace (the box of the cap's letters).
const WORDS = ['m', 'enter', 'backspace']
// The word of such a key as it is drawn: the cap's top stands nearer the lens than the page, so its word lies `word.lift` of its way from the frame's middle further out than its seat
const wordBox = (k: { name: string; w: number; cx: number; cy: number }): [number, number, number, number] => {
  const W = SHOT.body.word
  const hw = k.w < 100 ? W.half : W.char * k.name.length
  const cx = k.cx + (k.cx - 960) * W.lift, cy = k.cy + (k.cy - 540) * W.lift
  return [cx - hw, cy - W.up, cx + hw, cy + W.down]
}
// How far a place of the page is from the nearest such word, and the way to it: [px, x, y] (Infinity when the board has none)
export const wordAway = (x: number, y: number): [number, number, number] => {
  let best: [number, number, number] = [Infinity, 0, 0]
  for (const k of seats) {
    if (!WORDS.includes(k.name)) continue
    const [x0, y0, x1, y1] = wordBox(k)
    const dx = x < x0 ? x0 - x : x > x1 ? x1 - x : 0, dy = y < y0 ? y0 - y : y > y1 ? y1 - y : 0
    const far = Math.hypot(dx, dy)
    if (far < best[0]) best = [far, dx, dy]
  }
  return best
}
const onWord = (x: number, y: number, r: number): boolean => seats.some((k) => WORDS.includes(k.name) && Math.abs(x - k.cx) < (k.w < 100 ? 12 : k.w / 2 - 12) + r && Math.abs(y - k.cy) < 13 + r)

// Smooth noise in two directions, made of the film's own hash: no chance in it.
const noise2 = (x: number, y: number, salt: number): number => {
  const x0 = Math.floor(x)
  const y0 = Math.floor(y)
  const fx2 = x - x0
  const fy2 = y - y0
  const sx = fx2 * fx2 * (3 - 2 * fx2)
  const sy = fy2 * fy2 * (3 - 2 * fy2)
  const g = (a: number, b: number): number => hash01(a & 1023, b & 1023, salt)
  return (g(x0, y0) * (1 - sx) + g(x0 + 1, y0) * sx) * (1 - sy) + (g(x0, y0 + 1) * (1 - sx) + g(x0 + 1, y0 + 1) * sx) * sy
}
const cloud = (x: number, y: number, salt: number): number => 0.5 * noise2(x, y, salt) + 0.3 * noise2(x * 2.1, y * 2.1, salt + 1) + 0.2 * noise2(x * 4.3, y * 4.3, salt + 2)

// A roll of smoke seen from above: no disc and no firm edge. It is thick in its middle and frays out to nothing, its rim eaten by the same noise that shades it, so that turning rolls laid over one another show an outline that changes with every frame. Grey, with its own alpha; three of them, made once.
const billowMade: THREE.DataTexture[] = []
function billow(which: number): THREE.DataTexture {
  const made = billowMade[which]
  if (made) return made
  const size = 128
  const data = new Uint8Array(size * size * 4)
  const salt = 977 + which * 17
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const u = ((x + 0.5) / size) * 2 - 1
    const v = ((y + 0.5) / size) * 2 - 1
    const r = Math.hypot(u, v)
    const n = cloud(u * 2.6 + 9, v * 2.6 + 9, salt)
    const fine = cloud(u * 6.5 + 31, v * 6.5 + 31, salt + 5)
    // The rim is eaten: where the noise is low the smoke ends sooner
    const body = 1 - smooth((r + 0.8 * (0.5 - n) - 0.3) / 0.56)
    const alpha = clamp(body * (0.45 + 0.8 * fine), 0, 1) * (1 - smooth((r - 0.8) / 0.2))
    // Its own rolls: paler on the side toward the light (up the picture and to the left), darker in its folds
    const lit = 0.58 + 0.62 * (n - 0.5) * 2 + 0.16 * (-u * 0.6 + v * 0.6) + 0.3 * (fine - 0.5)
    const tone = Math.round(255 * clamp(lit, 0.2, 1))
    const i = (y * size + x) * 4
    data[i] = tone
    data[i + 1] = tone
    data[i + 2] = tone
    data[i + 3] = Math.round(255 * alpha)
  }
  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat, THREE.UnsignedByteType)
  tex.magFilter = THREE.LinearFilter
  tex.minFilter = THREE.LinearMipmapLinearFilter
  tex.generateMipmaps = true
  tex.colorSpace = THREE.NoColorSpace
  tex.needsUpdate = true
  billowMade[which] = tex
  return tex
}

// Soot on the plate round a blown hatch: thickest at the hole, thrown outward in a ragged fan of tongues of uneven length, none of them a ring. `px` is the side of the picture on the page; the hole's rim stands at `rim` px from its middle. Black, with its own alpha; made once.
let sootMade: THREE.DataTexture | null = null
function soot(px: number, rim: number, reach: [number, number]): THREE.DataTexture {
  if (sootMade) return sootMade
  const size = 256
  const data = new Uint8Array(size * size * 4)
  // The reach of the soot by its direction: a slow swell with tongues on it
  const turnNoise = (a: number, n: number, salt: number): number => {
    const t = (((a / (Math.PI * 2)) % 1) + 1) % 1 * n
    const i = Math.floor(t)
    const f = t - i
    const e = f * f * (3 - 2 * f)
    return hash01(i % n, 7, salt) * (1 - e) + hash01((i + 1) % n, 7, salt) * e
  }
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const u = (((x + 0.5) / size) * 2 - 1) * (px / 2)
    const v = (((y + 0.5) / size) * 2 - 1) * (px / 2)
    const r = Math.hypot(u, v)
    const a = Math.atan2(v, u)
    const far = rim + reach[0] * (0.45 + 0.55 * turnNoise(a, 5, 611)) + (reach[1] - reach[0]) * turnNoise(a, 13, 612) ** 2 + 26 * turnNoise(a, 41, 613) ** 3
    const t = clamp((r - rim * 0.86) / Math.max(1, far - rim * 0.86), 0, 1)
    const streak = 0.72 + 0.28 * turnNoise(a, 67, 614)
    const grain = 0.8 + 0.2 * cloud(u * 0.09 + 40, v * 0.09 + 40, 615)
    const alpha = r < rim * 0.86 ? 0 : (1 - t) ** 0.85 * streak * grain * smooth((r - rim * 0.86) / 5)
    const i = (y * size + x) * 4
    data[i] = 255
    data[i + 1] = 255
    data[i + 2] = 255
    data[i + 3] = Math.round(255 * clamp(alpha, 0, 1))
  }
  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat, THREE.UnsignedByteType)
  tex.magFilter = THREE.LinearFilter
  tex.minFilter = THREE.LinearMipmapLinearFilter
  tex.generateMipmaps = true
  tex.colorSpace = THREE.NoColorSpace
  tex.needsUpdate = true
  sootMade = tex
  return tex
}

// A broken piece of the dome: a chip with uneven sides, no rectangle.
const PIECE: [number, number][] = [[-0.5, -0.2], [-0.1, -0.5], [0.42, -0.36], [0.5, 0.08], [0.16, 0.2], [0.06, 0.5], [-0.36, 0.3]]
// The split of the dome, in a square of one px across the dome: a gap that is wide at the rim and runs out in a hair past the middle, with a kink in it.
const SPLIT: [number, number][] = [[-1, -0.2], [-0.62, -0.05], [-0.3, -0.17], [0.02, -0.03], [0.3, 0.08], [0.5, 0.05], [0.3, 0.15], [0.0, 0.11], [-0.28, 0.02], [-0.6, 0.15], [-1, 0.14]]

// The extra parts, hung on the turret's root (what does not rise or turn with it) and on its barrel (the second flash).
export function addSolo(root: THREE.Group, barrel: THREE.Group, muzzleX: number, head: THREE.Group, bezel: number, socket: number, domeWide: number): SoloData {
  const f = fx()
  const flash2Material = f.flashMaterial.clone()
  const flash2 = overlay(new THREE.Mesh(f.quad, flash2Material), 2)
  flash2.position.set(muzzleX + 6, 0, 3)
  flash2.visible = false
  barrel.add(flash2)
  // The flash as a body of fire: three unlike bodies, one shown on each frame of the flash
  const flareFire = (['body0', 'body1', 'body2'] as FireKind[]).map((kind) => new THREE.MeshBasicMaterial({ map: firePicture(kind), color: new THREE.Color(...SHOT.body.tone), transparent: true, depthWrite: false, depthTest: false, toneMapped: false, fog: false, side: THREE.DoubleSide }))
  const flare = flareFire.map((m) => { const q = overlay(new THREE.Mesh(f.quad, m), 3); q.visible = false; barrel.add(q); return q })
  // (its hot middle at the muzzle: a blunt yellow heart with an orange edge, tinted so that it is no whiter than a burst; without it the fire is orange on the orange of Enter and is not seen)
  const flareHeartMaterial = new THREE.MeshBasicMaterial({ map: firePicture('heart'), color: new THREE.Color(...SHOT.body.heartTone), transparent: true, depthWrite: false, depthTest: false, toneMapped: false, fog: false })
  const flareHeart = overlay(new THREE.Mesh(f.quad, flareHeartMaterial), 4)
  flareHeart.visible = false
  barrel.add(flareHeart)
  // The gun's red light: a lamp on the head, a dot where it is aimed (with a soft red round it), and the line between that shows in the blinks before a shot (a core and a soft halo). It is drawn as paint, not as light: added light does not show on the pale caps.
  const round = new THREE.CircleGeometry(0.5, 28)
  const red = (o: THREE.MeshBasicMaterialParameters, n: number, g: THREE.BufferGeometry = f.quad): THREE.Mesh => {
    const m = overlay(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: new THREE.Color(...SIGHT_RED), transparent: true, depthWrite: false, depthTest: false, toneMapped: false, ...o })), n)
    m.visible = false
    return m
  }
  // (the line and the dot are tested against what stands over the caps: where they meet the arrow they are cut, and no red lies on him)
  // (three pieces of it at most, each a core and a halo: the line has a gap under a letter it cannot pass by)
  const sight = [0, 1, 2].flatMap(() => [red({ depthTest: true }, 40), red({ depthTest: true }, 39)])
  // The dot: a small pale hot core, a soft red round it, and a wide faint red that reddens the cap it lies on (none of them a hard disc)
  const spot = [red({ alphaMap: f.halo, color: new THREE.Color(...SIGHT_CORE), depthTest: true }, 42), red({ alphaMap: f.halo, depthTest: true }, 41), red({ alphaMap: f.halo, depthTest: true }, 40)]
  const lamp = red({}, 43, round)
  head.add(...sight, ...spot, lamp)
  const muzzle: THREE.Mesh[] = []
  const muzzleMaterials: THREE.MeshBasicMaterial[] = []
  for (let i = 0; i < SHOT.smoke; i++) {
    const m = f.puffMaterial.clone()
    // Linear light: the smoke of a shot is a mid grey against the pale caps
    m.color.setRGB(0.18, 0.175, 0.165)
    const puff = overlay(new THREE.Mesh(f.quad, m), 12 + i)
    puff.visible = false
    muzzle.push(puff)
    muzzleMaterials.push(m)
    root.add(puff)
  }
  const smoke: THREE.Mesh[] = []
  const smokeMaterials: THREE.MeshBasicMaterial[] = []
  for (let i = 0; i < WRECK.smoke; i++) {
    // Linear light: a tenth here is already a mid grey on the page, so the smoke of a wreck is set far lower
    const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.014, 0.012, 0.011), map: billow(i % 3), transparent: true, depthWrite: false, toneMapped: false })
    const puff = overlay(new THREE.Mesh(f.quad, m), 16 + i)
    puff.visible = false
    smoke.push(puff)
    smokeMaterials.push(m)
    root.add(puff)
  }
  // The ball of fire and the smoke it turns to are drawn as fire and smoke, not as light: light on a pale page is only a blush
  const fireMaterial = f.puffMaterial.clone()
  const fire = overlay(new THREE.Mesh(f.quad, fireMaterial), 24)
  fire.visible = false
  const coreMaterial = fireMaterial.clone()
  const core = overlay(new THREE.Mesh(f.quad, coreMaterial), 25)
  core.visible = false
  const heartMaterial = fireMaterial.clone()
  const heart = overlay(new THREE.Mesh(f.quad, heartMaterial), 26)
  heart.visible = false
  // A spark is a dash: a thin bar along its flight
  const dash = new THREE.BoxGeometry(1, 1, 1)
  const sparkMaterial = new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 1, 1), toneMapped: false })
  const sparks = overlay(new THREE.InstancedMesh(dash, sparkMaterial, WRECK.sparks), 28) as THREE.InstancedMesh
  sparks.frustumCulled = false
  sparks.userData.small = 'each'
  sparks.visible = false
  const burstMaterial = f.flashMaterial.clone()
  const burst = overlay(new THREE.Mesh(f.quad, burstMaterial), 29)
  burst.visible = false
  const scorchMaterial = f.scorchMaterial.clone()
  const scorch = overlay(new THREE.Mesh(f.quad, scorchMaterial), 1)
  scorch.visible = false
  const pieceMaterial = new THREE.MeshStandardMaterial({ color: new THREE.Color(0.03, 0.027, 0.025), roughness: 1, metalness: 0 })
  const chip = new THREE.ExtrudeGeometry(new THREE.Shape(PIECE.map(([x, y]) => new THREE.Vector2(x, y))), { depth: 1, bevelEnabled: false })
  chip.translate(0, 0, -0.5)
  const pieces = new THREE.InstancedMesh(chip, pieceMaterial, WRECK.pieces.length)
  pieces.frustumCulled = false
  pieces.castShadow = true
  pieces.visible = false
  // Soot on the plate, over the ring too
  const sootMaterial = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.012, 0.01, 0.009), map: soot(WRECK.soot, bezel, WRECK.sootReach), transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 })
  const sootMesh = overlay(new THREE.Mesh(f.quad, sootMaterial), 0)
  sootMesh.visible = false
  // The ring is torn open on one side: where it was there is the black of the hole, and the torn length of it stands bent outward and up
  const gap = new THREE.RingGeometry(socket - 2, bezel + 1.6, 20, 1, WRECK.tear[0], WRECK.tear[1])
  const dark = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.006, 0.005, 0.005), toneMapped: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 })
  const tear = overlay(new THREE.Mesh(gap, dark), 2)
  tear.visible = false
  const bent = new THREE.RingGeometry(socket + 0.6, bezel, 14, 1, 0, WRECK.tear[1] * 0.78)
  const torn = new THREE.MeshStandardMaterial({ color: new THREE.Color(0.11, 0.1, 0.095), roughness: 0.8, metalness: 0.5, side: THREE.DoubleSide })
  const flap = new THREE.Mesh(bent, torn)
  flap.castShadow = true
  flap.visible = false
  // The dome is split: a black gap from its rim to past its middle
  const splitMaterial = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.004, 0.003, 0.003), toneMapped: false, side: THREE.DoubleSide })
  const gash = new THREE.ShapeGeometry(new THREE.Shape(SPLIT.map(([x, y]) => new THREE.Vector2(x * domeWide, y * domeWide))))
  // It lies on the dome: lower toward the rim, as the dome is
  const gp = gash.getAttribute('position')
  for (let i = 0; i < gp.count; i++) {
    const r = Math.hypot(gp.getX(i), gp.getY(i))
    const round = Math.min(10, Math.max(0, r - (domeWide - 10)))
    gp.setZ(i, 0.9 - 2.4 * Math.min(1, r / (domeWide - 10)) - (10 - Math.sqrt(100 - round * round)))
  }
  const split = new THREE.Mesh(gash, splitMaterial)
  split.visible = false
  head.add(split)
  root.add(sootMesh, tear, flap, fire, core, heart, sparks, burst, scorch, pieces)
  return { sight, spot, lamp, muzzleX, soot: sootMesh, sootMaterial, tear, flap, split, splitMaterial, owned: [dash, chip, gap, dark, bent, torn, gash], spark: new THREE.Color(), scorch, scorchMaterial, flare, flareFire, flareHeart, flareHeartMaterial, flash2, flash2Material, muzzle, muzzleMaterials, burst, burstMaterial, fire, fireMaterial, core, coreMaterial, heart, heartMaterial, sparks, sparkMaterial, smoke, smokeMaterials, pieces, pieceMaterial }
}

export function dropSolo(e: SoloData): void {
  for (const m of [...e.sight, ...e.spot, e.lamp]) (m.material as THREE.Material).dispose()
  e.lamp.geometry.dispose()
  e.flash2Material.dispose()
  for (const m of e.flareFire) m.dispose()
  e.flareHeartMaterial.dispose()
  e.burstMaterial.dispose()
  e.fireMaterial.dispose()
  e.heartMaterial.dispose()
  e.coreMaterial.dispose()
  e.sparkMaterial.dispose()
  e.scorchMaterial.dispose()
  e.pieceMaterial.dispose()
  e.sootMaterial.dispose()
  e.splitMaterial.dispose()
  for (const o of e.owned) o.dispose()
  for (const m of e.muzzleMaterials) m.dispose()
  for (const m of e.smokeMaterials) m.dispose()
}

export interface SoloParts {
  rise: THREE.Group
  head: THREE.Group
  barrel: THREE.Group
  sleeve: THREE.Mesh
  flash: THREE.Mesh
  flashMaterial: THREE.MeshBasicMaterial
  metal: THREE.MeshPhysicalMaterial
  steel: THREE.MeshPhysicalMaterial
  cool: [THREE.Color, THREE.Color]
  seed: number
}

// `a` is the angle the turret aims on the page, `since` the seconds since its last shot, `back` the px its barrel stands back, `dead` the seconds since it was blown up (under 0: it stands), `top` the height of the dome over the deck, `cap` the height of a keycap over the deck, `muzzle` where its muzzle is from its own centre and deck.
export function poseSolo(d: SoloParts, e: SoloData, ctx: RealContext, at: { x: number; y: number; z: number }, a: number, since: number, back: number, dead: number, up: number, top: number, cap: number, muzzle: { x: number; y: number; z: number }, shots: number, kick: number, reach = 0, lit = 0, beam = 0, clear: number = SOLO.sight.clear, gaps: number[] = []): void {
  const alive = dead < 0
  // The red light: the lamp on the head; the dot `reach` px from the turret's middle along the barrel's line, at the height of the caps; and, in the blinks before a shot, the line to it
  const G = SOLO.sight
  const shown = alive && reach > e.muzzleX + 12 && lit > 0.01
  const z = cap - top + 4
  const fade = (m: THREE.Mesh, o: number): void => { (m.material as THREE.MeshBasicMaterial).opacity = Math.min(1, o) }
  e.lamp.visible = shown
  if (shown) {
    e.lamp.position.set(G.lamp.x, G.lamp.y, 3)
    // (the gun's own lamp grows with each blink of its line: the line is read as its light)
    e.lamp.scale.set(G.lamp.size * (1 + G.lamp.flare * beam), G.lamp.size * (1 + G.lamp.flare * beam), 1)
    fade(e.lamp, G.strong * Math.min(1, lit))
  }
  ;[G.core, G.dot, G.glow].forEach((size, i) => {
    const m = e.spot[i]!
    m.visible = shown
    m.position.set(reach, 0, z)
    m.scale.set(size * (i === 2 ? 1 : 0.7 + 0.3 * lit), size * (i === 2 ? 1 : 0.7 + 0.3 * lit), 1)
    fade(m, G.strong * (i === 2 ? G.faint : 1) * Math.min(1, lit))
  })
  // (`clear`: the px from the gun's middle at which the line starts, the muzzle at the soonest; `gaps`: the px at which it is broken under a letter and goes on, two gaps at most)
  // (`nose`: the line is seen to leave the muzzle, so it starts in the muzzle's own glow, that many px from the barrel's end; Builder, December 2, 10:33 AM MT)
  const from = Math.max(e.muzzleX + G.nose, clear)
  const to = reach - G.dot / 2
  const pieces: [number, number][] = []
  let on = from
  for (let n = 0; n + 1 < gaps.length; n += 2) {
    const g0 = gaps[n]!, g1 = gaps[n + 1]!
    if (g1 <= g0 || g1 <= on) continue
    if (g0 > on + 4) pieces.push([on, Math.min(g0, to)])
    on = Math.max(on, g1)
  }
  if (to > on + 4) pieces.push([on, to])
  e.sight.forEach((m, n) => {
    const piece = pieces[n >> 1]
    m.visible = shown && beam > 0.02 && piece !== undefined && piece[1] > piece[0]
    if (!m.visible || !piece) return
    m.position.set((piece[0] + piece[1]) / 2, 0, z)
    m.scale.set(Math.max(1, piece[1] - piece[0]), n & 1 ? G.halo : G.wide, 1)
    fade(m, G.strong * (n & 1 ? G.faint : 1) * beam)
  })
  const ca = Math.cos(a)
  const sa = Math.sin(a)

  // The shot: a short blunt body of fire at the muzzle, along the barrel, for the frames of the flash; it lights the deck round the muzzle
  const flashing = alive && up >= 1 && since < SHOT.flash
  e.flash2.visible = false
  d.flash.visible = false
  // (counted in whole film frames from the frame of the shot: a film frame is drawn from samples of its first half and the shot falls between them, so the frame of the shot holds the fire in half its samples only. The fire is at its longest on that frame and on the next, where it is whole; then half as long; then an ember)
  const shotFrames = Math.round(since * 60)
  const burning = alive && up >= 1 && since >= 0 && shotFrames <= 3
  const lit3 = burning ? Math.max(0, shotFrames - 1) : -1
  // (the fire keeps off the word of M, Enter or Backspace: Builder, December 2, 10:33 AM MT. Where such a word lies beside the fire's line within its length, the body is as narrow as leaves the word `word.by` px clear, `word.thin` of its width at the least, and is set to the other side for the rest, `word.aside` px at most)
  const W = SHOT.body.word
  const spare = (long: number, half: number): { thin: number; aside: number } => {
    let near = Infinity, sign = 0
    for (const k of seats) {
      if (!WORDS.includes(k.name)) continue
      const [x0, y0, x1, y1] = wordBox(k)
      for (const [x, y] of [[x0, y0], [x1, y0], [x0, y1], [x1, y1]] as const) {
        const dx = x - at.x - muzzle.x, dy = y - at.y - muzzle.y
        const u = dx * ca + dy * sa, v = -dx * sa + dy * ca
        if (u > -W.behind && u < long && Math.abs(v) < near) { near = Math.abs(v); sign = Math.sign(v) }
      }
    }
    const room = near - W.by
    if (room >= half) return { thin: 1, aside: 0 }
    const thin = Math.max(W.thin, room / half)
    return { thin, aside: sign * Math.min(W.aside, Math.max(0, half * thin - room)) }
  }
  e.flare.forEach((m, i) => {
    m.visible = burning && i === (lit3 + shots) % e.flare.length
    if (!m.visible) return
    const B = SHOT.body
    const long = B.px[lit3]!
    // (the picture is `span` lengths square, its root `root` of the way along it: the root stands at the muzzle)
    const side = BODY.span * long
    const off = spare(long, long * B.wide * W.body)
    m.position.set(e.muzzleX + B.from + (0.5 - BODY.root) * side, off.aside, 3)
    m.scale.set(side, side * B.wide * off.thin * (hash01(shots, 17, d.seed) < 0.5 ? -1 : 1), 1)
    e.flareFire[i]!.opacity = B.strong[lit3]!
  })
  const heart = burning ? SHOT.body.heart[lit3]! : 0
  e.flareHeart.visible = heart > 0
  if (heart > 0) {
    const off = spare(heart, SHOT.body.heartWide[lit3]! * 0.5)
    e.flareHeart.position.set(e.muzzleX + SHOT.body.from + heart * 0.45, off.aside, 3.4)
    e.flareHeart.scale.set(heart, SHOT.body.heartWide[lit3]! * off.thin, 1)
    e.flareHeartMaterial.opacity = SHOT.body.strong[lit3]!
  }
  if (flashing) {
    const t = since / SHOT.flash
    const [lx, ly, lz] = [at.x + muzzle.x + ca * 10, at.y + muzzle.y + sa * 10, at.z + muzzle.z + 6]
    ctx.light({ x: lx, y: ly, z: lz, colour: [1, 0.52, 0.16], power: SHOT.light * (1 - t) ** 1.3, reach: shortOfNote(ctx, lx, ly, lz, SHOT.reach) })
  }
  // Smoke that is left where the muzzle stood
  e.muzzle.forEach((puff, i) => {
    // A small grey puff once the flash is gone, of three unlike lobes: it is born small where the muzzle stood when it fired, its lobes part and grow, it rises a little toward the lens and thins to nothing. It stays by the muzzle and does not follow the shot.
    const t = (since - SHOT.smokeFrom) / SHOT.smokeSeconds
    puff.visible = alive && up >= 1 && shots > 0 && t > 0 && t < 1
    if (!puff.visible) return
    const h = (salt: number): number => hash01(i + shots * 7, salt, d.seed)
    const grown = 1 - (1 - t) ** 2
    const way = h(31) * Math.PI * 2 + (i / SHOT.smoke) * Math.PI * 2
    const apart = (SHOT.lobe[0] + (SHOT.lobe[1] - SHOT.lobe[0]) * grown) * (0.6 + 0.4 * h(32))
    const out = back + 6 + SHOT.drift * grown + Math.cos(way) * apart
    const side = Math.sin(way) * apart
    const size = (SHOT.grow[0] + (SHOT.grow[1] - SHOT.grow[0]) * grown) * [1, 0.72, 0.86][i % 3]! * (0.9 + 0.2 * h(33))
    // No smoke on the word of M, Enter or Backspace (Builder, December 2): a lobe that lies on one of those words now, or would when full grown, is not drawn at all, so none comes and goes
    const far = back + 6 + SHOT.drift + Math.cos(way) * SHOT.lobe[1] * (0.6 + 0.4 * h(32))
    const farSide = Math.sin(way) * SHOT.lobe[1] * (0.6 + 0.4 * h(32))
    const full = SHOT.grow[1] * [1, 0.72, 0.86][i % 3]! * (0.9 + 0.2 * h(33))
    if (onWord(at.x + muzzle.x + ca * out - sa * side, at.y + muzzle.y + sa * out + ca * side, size * SHOT.wordBy) || onWord(at.x + muzzle.x + ca * far - sa * farSide, at.y + muzzle.y + sa * far + ca * farSide, full * SHOT.wordBy)) { puff.visible = false; return }
    puff.position.set(muzzle.x + ca * out - sa * side, -(muzzle.y + sa * out + ca * side) + SHOT.rise * t, muzzle.z + 8 + SHOT.rise * t)
    puff.scale.set(size, size, 1)
    puff.rotation.z = h(34) * Math.PI * 2 + t * (h(35) - 0.5) * 2
    e.muzzleMaterials[i]!.opacity = SHOT.smokeDark * smooth(t / 0.08) * (1 - t) ** SHOT.thin
  })
  // The body is rocked back on its mount by the shot, as far as the barrel is thrown
  const rock = alive && kick > 0 ? SHOT.rock * Math.max(-0.4, Math.min(1, back / kick)) : 0
  if (alive) {
    d.rise.quaternion.setFromAxisAngle(axis.set(-sa, -ca, 0).normalize(), rock)
    d.head.rotation.x = 0
    d.head.rotation.y = 0
    d.barrel.rotation.x = 0
    d.barrel.rotation.z = 0
    d.barrel.visible = true
    d.sleeve.visible = true
  }

  e.burst.visible = false
  e.pieces.visible = false
  e.fire.visible = false
  e.core.visible = false
  e.heart.visible = false
  e.sparks.visible = false
  e.scorch.visible = !alive
  e.soot.visible = !alive
  e.tear.visible = !alive
  e.flap.visible = !alive
  e.split.visible = !alive
  // A dome that stands is the bright turned metal it was made; a blown one is dull: no gloss is left on it
  for (const m of [d.metal, d.steel]) {
    const was = (m.userData.was ??= { rough: m.roughness, coat: m.clearcoat, env: m.envMapIntensity, metal: m.metalness }) as { rough: number; coat: number; env: number; metal: number }
    m.roughness = alive ? was.rough : 1
    m.clearcoat = alive ? was.coat : 0
    m.envMapIntensity = alive ? was.env : 0.12
    m.metalness = alive ? was.metal : Math.min(was.metal, 0.25)
  }
  if (alive) {
    for (const puff of e.smoke) puff.visible = false
    return
  }
  const outward = at.x < 960 ? -1 : 1
  // The soot: thrown outward, off the page's side, more than toward the keys
  e.soot.position.set(outward * 16, 0, 1.3)
  e.soot.scale.set(WRECK.soot, WRECK.soot, 1)
  e.soot.rotation.z = hash01(6, 9, d.seed) * Math.PI * 2
  e.sootMaterial.opacity = WRECK.sootDark * smooth(dead / 0.05)
  // The tear in the ring: on the side away from the keys, up or down the page by the turret
  const tearAt = (outward < 0 ? Math.PI : 0) + (hash01(8, 9, d.seed) - 0.5) * 1.5 - WRECK.tear[0] - WRECK.tear[1] / 2
  e.tear.position.set(0, 0, 1.15)
  e.tear.rotation.z = tearAt
  // The torn length hangs on by one end, swung outward about it and tipped up
  const hinge = tearAt + WRECK.tear[0]
  const hx = Math.cos(hinge) * TURRET_RIM
  const hy = Math.sin(hinge) * TURRET_RIM
  qz.setFromAxisAngle(axis.set(0, 0, 1), hinge - WRECK.flap)
  qb.setFromAxisAngle(axis.set(Math.cos(hinge), Math.sin(hinge), 0), -0.5)
  e.flap.quaternion.copy(qb).multiply(qz)
  e.flap.position.set(hx, hy, 2.2).sub(v3.set(TURRET_RIM, 0, 0).applyQuaternion(e.flap.quaternion))
  // The split glows for a few frames and is black after
  const hot = Math.exp(-dead / 0.16)
  e.splitMaterial.color.setRGB(0.004 + 1.4 * hot, 0.003 + 0.34 * hot, 0.003 + 0.02 * hot)
  e.split.rotation.z = WRECK.split + (d.seed & 1 ? 1.9 : 0)
  // The deck round the hatch is burnt black
  e.scorch.position.set(0, 0, 0.9)
  e.scorch.scale.set(WRECK.scorch, WRECK.scorch, 1)
  e.scorch.rotation.z = hash01(5, 9, d.seed) * Math.PI * 2
  e.scorchMaterial.opacity = WRECK.scorchDark * smooth(dead / 0.07)

  // Blown up. The burst: two frames of white, a star thrown wide
  const t = dead
  if (t < WRECK.burst) {
    const u = t / WRECK.burst
    const power = (1 - u) ** 1.4 * WRECK.burstPower
    const size = WRECK.burstSize[0] + (WRECK.burstSize[1] - WRECK.burstSize[0]) * (1 - (1 - u) ** 2.2)
    e.burst.visible = true
    e.burst.position.set(0, 0, top + 16)
    e.burst.scale.set(size, size, 1)
    e.burst.rotation.z = hash01(7, 3, d.seed) * Math.PI * 2
    e.burstMaterial.color.setRGB(GLOW.chargeHigh[0] * power, GLOW.chargeHigh[1] * power, GLOW.chargeHigh[2] * power)
  }
  // The ball of fire, wider than the hatch it comes out of, so that it is never read as the dome changing colour: a dark red skin, an orange body, a yellow heart that is gone in four frames. Within six frames it is a ball of dark smoke that rolls outward, swells and thins.
  e.fire.visible = t < WRECK.fire
  e.core.visible = t < WRECK.fire
  e.heart.visible = t < WRECK.fireHot * 0.8
  if (t < WRECK.fire) {
    const u = t / WRECK.fire
    const k = t / WRECK.fireHot
    const out = at.x < 960 ? -1 : 1
    const size = WRECK.fireSize[0] + (WRECK.fireSize[1] - WRECK.fireSize[0]) * (1 - (1 - u) ** 2.4)
    const thin = 1 - smooth((u - 0.34) / 0.66)
    const ramp = (m: THREE.MeshBasicMaterial, stops: [number, number, number, number][], strong: number): void => {
      // Linear light. A stop is [k, red, green, blue]
      let a = stops[0]!
      let b = stops[stops.length - 1]!
      for (let i = 0; i + 1 < stops.length; i++) if (k >= stops[i]![0]) { a = stops[i]!; b = stops[i + 1]! }
      const f = clamp((k - a[0]) / Math.max(1e-6, b[0] - a[0]), 0, 1)
      m.color.setRGB(a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f, a[3] + (b[3] - a[3]) * f)
      m.opacity = strong
    }
    const soot: [number, number, number] = [0.013, 0.012, 0.011]
    ramp(e.fireMaterial, [[0, 0.62, 0.07, 0.012], [0.5, 0.2, 0.02, 0.01], [1, ...soot]], 0.97 * thin)
    e.fire.position.set(out * WRECK.fireOut * (0.4 + 2.6 * u), 46 * u, top + 10 + 60 * u)
    e.fire.scale.set(size, size * 0.94, 1)
    e.fire.rotation.z = out * 1.9 * u + hash01(11, 3, d.seed) * 6
    ramp(e.coreMaterial, [[0, 1.5, 0.5, 0.03], [0.55, 1, 0.16, 0.012], [1, 0.3, 0.03, 0.01], [1.5, ...soot]], 0.97 * thin)
    e.core.position.set(out * (WRECK.fireOut * 0.3 + 58 * u) + 10 * Math.sin(u * 9 + d.seed), -8 + 30 * u, top + 12 + 60 * u)
    e.core.scale.set(size * WRECK.roll, size * WRECK.roll, 1)
    e.core.rotation.z = -out * 2.4 * u + hash01(12, 3, d.seed) * 6
    if (e.heart.visible) {
      ramp(e.heartMaterial, [[0, 1.7, 1.5, 0.8], [0.4, 1.6, 0.9, 0.12], [0.8, 1.3, 0.4, 0.03]], 0.96 * (1 - smooth((k - 0.45) / 0.35)))
      e.heart.position.set(out * 6 - 8 * Math.cos(d.seed), 6, top + 14 + 60 * u)
      e.heart.scale.set(size * WRECK.heart, size * WRECK.heart * 0.92, 1)
      e.heart.rotation.z = hash01(13, 3, d.seed) * 6
    }
  }
  // Dark pieces of it are thrown out and come down on the bare plate round its hatch
  e.pieces.visible = true
  WRECK.pieces.forEach(([ox, oy], i) => {
    const h = (salt: number): number => hash01(i, salt, d.seed + 5)
    const side = at.x < 960 ? 1 : -1
    const air = WRECK.pieceAir[0] + (WRECK.pieceAir[1] - WRECK.pieceAir[0]) * h(61)
    const u = clamp(t / air, 0, 1)
    // (they are out of the heart of the fire at once: no three of them stand together in it)
    const go = 0.3 + 0.7 * (1 - (1 - u) ** 1.5)
    const high = WRECK.pieceHigh[0] + (WRECK.pieceHigh[1] - WRECK.pieceHigh[0]) * h(62)
    const skid = u >= 1 ? 6 * (1 - Math.exp(-(t - air) * 9)) : 0
    const far = 1 + skid / Math.hypot(ox, oy)
    e3.set(u < 1 ? h(63) * 9 * (1 - u) : 0, u < 1 ? h(64) * 7 * (1 - u) : 0, h(65) * Math.PI * 2 + 5 * go)
    q4.setFromEuler(e3)
    e.pieces.setMatrixAt(i, m4.compose(v3.set(ox * side * go * far, -oy * side * go * far, 2.5 + (top * 0.6) * (1 - u) + high * 4 * u * (1 - u)), q4, w3.set((i % 3 === 0 ? 30 : i % 3 === 1 ? 17 : 10) * (0.8 + 0.5 * h(66)), (i % 3 === 0 ? 20 : i % 3 === 1 ? 15 : 9) * (0.7 + 0.6 * h(67)), 3 + 3 * h(68))))
  })
  e.pieces.instanceMatrix.needsUpdate = true
  const glow = t < 0.3 ? (1 - t / 0.3) ** 1.2 : 0
  const ember = Math.exp(-t / (WRECK.ember * 0.2)) * (0.82 + 0.18 * Math.sin(ctx.time * 37 + d.seed))
  ctx.light({ x: at.x, y: at.y, z: at.z + top + 30, colour: [1, 0.48, 0.14], power: WRECK.light * glow + 0.5 * ember, reach: WRECK.reach, shadow: false })
  // Sparks: thin dashes that fly out fast and are dim and gone within eight frames
  if (t < WRECK.sparkSeconds[1]) {
    e.sparks.visible = true
    for (let i = 0; i < WRECK.sparks; i++) {
      const h = (salt: number): number => hash01(i, salt, d.seed)
      const life = WRECK.sparkSeconds[0] + (WRECK.sparkSeconds[1] - WRECK.sparkSeconds[0]) * h(51)
      const u = t / life
      const dir = h(52) * Math.PI * 2
      const speed = WRECK.sparkSpeed[0] + (WRECK.sparkSpeed[1] - WRECK.sparkSpeed[0]) * h(53)
      const rise = WRECK.sparkUp[0] + (WRECK.sparkUp[1] - WRECK.sparkUp[0]) * h(54)
      const z = Math.max(2, top + rise * t - (WRECK.pull / 2) * t * t)
      const far = 34 + speed * (1 - Math.exp(-t * 7)) / 7
      const long = u >= 1 ? 0 : (WRECK.sparkLong[0] + (WRECK.sparkLong[1] - WRECK.sparkLong[0]) * h(55)) * (1 - 0.55 * u)
      const wide = u >= 1 ? 0 : WRECK.sparkWide * (0.6 + 0.4 * h(56)) * (1 - 0.5 * u)
      q4.setFromAxisAngle(axis.set(0, 0, 1), dir)
      e.sparks.setMatrixAt(i, m4.compose(v3.set(Math.cos(dir) * far, Math.sin(dir) * far, z), q4, w3.set(long, wide, wide)))
      const dim = Math.min(1, u) ** 0.7
      e.sparks.setColorAt(i, e.spark.setRGB(WRECK.sparkYoung[0] + (WRECK.sparkOld[0] - WRECK.sparkYoung[0]) * dim, WRECK.sparkYoung[1] + (WRECK.sparkOld[1] - WRECK.sparkYoung[1]) * dim, WRECK.sparkYoung[2] + (WRECK.sparkOld[2] - WRECK.sparkYoung[2]) * dim))
    }
    e.sparks.instanceMatrix.needsUpdate = true
    if (e.sparks.instanceColor) e.sparks.instanceColor.needsUpdate = true
  }
  // The dome is thrown up, comes down askew and lower than it stood, and is charred; it glows where it burns and the glow dies
  const hop = t < WRECK.hopSeconds ? WRECK.hop * 4 * (t / WRECK.hopSeconds) * (1 - t / WRECK.hopSeconds) : 0
  const set = smooth(t / (WRECK.hopSeconds * 0.8))
  d.rise.quaternion.identity()
  d.rise.position.z += hop - WRECK.sink * set
  d.head.rotation.x = WRECK.tilt[0] * set * (d.seed & 1 ? 1 : -1)
  d.head.rotation.y = WRECK.tilt[1] * set
  // Charred at once: no frame shows the dome or the barrel painted by the fire
  const char = 1 - (1 - WRECK.char) * smooth((t + 0.012) / 0.014)
  d.metal.color.copy(d.cool[0]).multiplyScalar(char)
  d.steel.color.copy(d.cool[1]).multiplyScalar(char)
  // It is charred, not painted: only a dull red in its seams for a few frames
  d.metal.emissive.setRGB(GLOW.hot[0] * 0.5 * ember, GLOW.hot[1] * 0.7 * ember, GLOW.hot[2] * 0.4 * ember)
  d.steel.emissive.setRGB(GLOW.hot[0] * 0.6 * ember, GLOW.hot[1] * 1 * ember, GLOW.hot[2] * 0.6 * ember)
  // The barrel is thrown up out of its sleeve, end over end, and comes down on the bare plate beside its own hatch: above it for the left turret, below it for the right one, so no key is covered by it
  d.sleeve.visible = false
  const u = Math.min(1, t / WRECK.throw)
  const left = at.x < 960
  // It is seen to leave: half its way within the first six frames
  const go = 1 - (1 - u) ** 2.3
  const px = Math.cos(a) * MIDDLE * (1 - go) + WRECK.to[0] * (left ? -1 : 1) * go
  const py = Math.sin(a) * MIDDLE * (1 - go) + WRECK.to[1] * (left ? -1 : 1) * go
  const lie = WRECK.lie - top + WRECK.sink * set - hop
  const bounce = t > WRECK.throw && t < WRECK.throw + 0.16 ? 9 * Math.sin(((t - WRECK.throw) / 0.16) * Math.PI) : 0
  const high = AXIS * (1 - u) + lie * u + WRECK.high * 4 * u * (1 - u) + bounce
  // It turns about its own middle as it flies and comes to lie nearly along the rows; the dome's tilt is taken out of it: it is no longer held by the dome
  const end = left ? WRECK.yaw : Math.PI - WRECK.yaw
  const turn = a + Math.atan2(Math.sin(end - a), Math.cos(end - a)) * go
  qb.setFromEuler(e3.set(0, -WRECK.turns * Math.PI * 2 * (1 - (1 - u) ** 1.4), 0))
  qz.setFromAxisAngle(axis.set(0, 0, 1), -turn).multiply(qb)
  d.head.updateMatrix()
  qf.copy(d.head.quaternion).invert()
  // The head already faces along the aim: what is asked for here is told from the page, so the aim is taken out with the tilt
  v3.set(px, -py, high).sub(w3.set(MIDDLE, 0, 0).applyQuaternion(qz)).applyQuaternion(qf)
  d.barrel.visible = true
  d.barrel.position.copy(v3)
  d.barrel.quaternion.copy(qf).multiply(qz)
  d.flash.visible = false
  // Smoke: thick, black and lit warm from the hole at first; it rolls outward, pales toward its rim and thins, and within two seconds only a wisp still comes off the wreck
  const run = t + WRECK.smokeRush * (1 - Math.exp(-t / 0.3))
  const wane = 1 - WRECK.smokeThin[2] * smooth((t - WRECK.smokeThin[0]) / WRECK.smokeThin[1])
  const warm = Math.max(0, 1 - t / WRECK.smokeWarm)
  e.smoke.forEach((puff, i) => {
    const phase = (run / WRECK.smokeEvery + i / WRECK.smoke) % 1
    const born = run - phase * WRECK.smokeEvery
    puff.visible = born >= 0
    if (!puff.visible) return
    const h = (salt: number): number => hash01(i, salt + Math.floor(run / WRECK.smokeEvery + i / WRECK.smoke), d.seed)
    const strength = WRECK.smokeLeft + (1 - WRECK.smokeLeft) * (1 - smooth((born - 0.4) / WRECK.smokeStrong))
    // What is born late is the wisp: smaller rolls, and fewer of them reach far
    const small = 1 - 0.5 * smooth((born - 0.5) / 1.2)
    // Seen from straight above, the column comes at the lens: a cloud that swells over the wreck, black and small where it leaves the dome, grey and wide where it thins out. It is blown outward, off the page's side, and never reaches the small line of words above the deck
    const size = (WRECK.smokeSize[0] + (WRECK.smokeSize[1] - WRECK.smokeSize[0]) * (1 - (1 - phase) ** 1.5)) * (0.72 + 0.6 * h(71)) * small * 1.25
    const sway = Math.sin(ctx.time * 1.3 + i * 1.9 + d.seed) * 26 * phase + (h(72) - 0.5) * 34 * phase
    // It leans away from the keys, so that none of them stands in it
    const lean = (at.x < 960 ? -1 : 1) * WRECK.smokeLean * phase ** 1.4
    puff.position.set((h(72) - 0.5) * 14 + sway + lean, (h(73) - 0.5) * 12 + WRECK.smokeDrift * phase ** 0.8 + (h(76) - 0.5) * 84 * phase, top + 8 + WRECK.smokeRise * phase)
    puff.scale.set(size, size * 1.12, 1)
    // Each roll turns as it goes, some one way and some the other: the cloud's outline is never the same on two frames
    puff.rotation.z = h(74) * Math.PI * 2 + t * WRECK.smokeTurn * (h(75) > 0.5 ? 1 : -1) * (0.5 + h(77))
    const grey = WRECK.smokeTone[0] + (WRECK.smokeTone[1] - WRECK.smokeTone[0]) * phase ** 0.7
    // Lit from the fire in the hole while it burns: the root of the smoke is a dull red, its rim is not
    const lit = warm * (1 - phase) ** 2
    e.smokeMaterials[i]!.color.setRGB(grey + 0.5 * lit, grey * 0.97 + 0.1 * lit, grey * 0.94 + 0.01 * lit)
    e.smokeMaterials[i]!.opacity = soloBare() ? 0 : WRECK.smokeDark * strength * wane * smooth(phase / 0.07) * (1 - phase) ** 1.1
  })
}

// The heavy blast's own look (the critic's ruling of December 1 on the shot): white hot only in the front third of its head, a yellow and orange body, a darker red edge; a tail of fire that is drawn as fire and not as light, so that it keeps its colour over the pale keys; sparks as short streaks of three sizes that are left behind, fall and die on the deck; and the keys near it warmed (their blue taken down), which light alone cannot do on a cap that is nearly white already.
export const FIREBALL = {
  long: 1.15, back: 2.3, taper: 0.7, core: 0.3, rim: [0.07, 0.34] as [number, number], gap: 0.45,
  white: [1, 0.96, 0.8] as [number, number, number], yellow: [1, 0.72, 0.16] as [number, number, number], orange: [1, 0.34, 0.03] as [number, number, number], red: [0.46, 0.045, 0.008] as [number, number, number],
  tail: 150, tailShare: 0.6, tailShort: 30, inner: 0.52, alive: 0.1,
  lick: { wide: 0.15, back: 0.5, core: 0.11, at: [-0.15, -0.3, 0.2, 0, 0.32, -0.22], side: [1, -1, -1, 1, -1, 1], high: [0.3, 0.27, 0.25, 0.32, 0.28, 0.26] },
  // (a lick stands off the round of the head, forward of its neck, and leans back only a little: placed on the neck or swept far back it left a round bite in the head's side; the critic, December 2, 12:46 PM MT)
  // (the shed sparks are no row of crumbs: each is thrown off the tail to one side at `turn` radians from the way back, `out` px a frame, and they are of unlike size and of three tones: white-yellow, orange, dark)
  // (twice as many, and 3 to 5 px across over their three frames (`size` is half of that at birth), where they were two to four of under 3 px and hardly seen; the critic, December 2, 1:00 PM MT. Three frames of them and the drop's own six sparks fill the thirty places of a blast's sparks: no more without more places.)
  // The tail sheds: on every film frame `shed.many` sparks of `shed.size` px are left behind the tail, each alive `shed.life` frames at most, none ahead of the head
  shed: { many: [4, 8] as [number, number], size: [2.2, 4] as [number, number], life: [2, 3] as [number, number], along: [0.3, 1] as [number, number], side: 0.3, carry: 0.2, long: 1.7, turn: [0.5, 1.25] as [number, number], out: [4, 9] as [number, number], tones: [[1, 0.93, 0.62], [1, 0.5, 0.1], [0.5, 0.13, 0.03]] as [number, number, number][] },
  skinTone: [1.25, 0.25, 0] as [number, number, number],
  warm: 880, fall: 0.13, cool: [0.03, 0.26, 0.72] as [number, number, number],
  draw: 0.25,
  sparks: 6, life: [0.07, 0.16] as [number, number], left: [0.5, 1.25] as [number, number], side: 150, up: [40, 170] as [number, number], pull: 1100, floor: -14, sizes: [2, 2.5, 3], streak: [4, 6.6] as [number, number],
  young: [1.2, 0.66, 0.1] as [number, number, number], old: [0.6, 0.09, 0.01] as [number, number, number]
}

interface HeavyKit { head: THREE.BufferGeometry; heads: THREE.BufferGeometry[]; headMaterial: THREE.MeshBasicMaterial; tail: THREE.BufferGeometry; inner: THREE.BufferGeometry; tailMaterial: THREE.MeshBasicMaterial; warmMaterial: THREE.MeshBasicMaterial }
let heavyMade: HeavyKit | null = null

const blend = (a: number[], b: number[], t: number): [number, number, number] => [a[0]! + (b[0]! - a[0]!) * t, a[1]! + (b[1]! - a[1]!) * t, a[2]! + (b[2]! - a[2]!) * t]

// A cone of fire that thins to nothing behind the head: its colour runs from `from` at the head to `to` at its end, and it fades out along its length.
function fireGeometry(from: number[], to: number[], segments = 12, steps = 10): THREE.BufferGeometry {
  const pos: number[] = []
  const col: number[] = []
  const idx: number[] = []
  for (let k = 0; k <= steps; k++) {
    const t = k / steps
    const r = (1 - t) ** 1.3
    const c = blend(from, to, t ** 0.8)
    for (let i = 0; i < segments; i++) {
      const a = (i / segments) * Math.PI * 2
      pos.push(-t, Math.cos(a) * r, Math.sin(a) * r)
      col.push(c[0], c[1], c[2], (1 - t) ** 1.2)
    }
  }
  for (let k = 0; k < steps; k++) {
    for (let i = 0; i < segments; i++) {
      const a = k * segments + i
      const b = k * segments + ((i + 1) % segments)
      idx.push(a, b, a + segments, b, b + segments, a + segments)
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 4))
  g.setIndex(idx)
  return g
}

// The light a fire throws on what lies under it: strongest right under it, half of that `half` of the way to the picture's edge, and a long thin foot beyond, so that it is seen to fall off across every key it reaches and no key is lit flat from edge to edge. Grey; made once.
let fallMade: THREE.DataTexture | null = null
function fallPicture(half: number): THREE.DataTexture {
  if (fallMade) return fallMade
  const size = 128
  const data = new Uint8Array(size * size * 4)
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const r = Math.hypot(((x + 0.5) / size) * 2 - 1, ((y + 0.5) / size) * 2 - 1)
    const g = Math.round(255 * (1 / (1 + (r / half) ** 2)) * smooth((1 - r) / 0.45))
    data.set([g, g, g, 255], (y * size + x) * 4)
  }
  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat, THREE.UnsignedByteType)
  tex.magFilter = THREE.LinearFilter
  tex.minFilter = THREE.LinearFilter
  tex.colorSpace = THREE.NoColorSpace
  tex.needsUpdate = true
  fallMade = tex
  return tex
}

function heavyKit(): HeavyKit {
  if (heavyMade) return heavyMade
  const F = FIREBALL
  // Noise round the head, `n` cells to the turn
  const round = (a: number, n: number, salt: number): number => {
    const t = (((a / (Math.PI * 2)) % 1) + 1) % 1 * n
    const i = Math.floor(t)
    const f = t - i
    const e = f * f * (3 - 2 * f)
    return hash01(i % n, 11, salt) * (1 - e) + hash01((i + 1) % n, 11, salt) * e
  }
  const makeHead = (core: number, lick: { side: number; at: number; high: number } | null): THREE.BufferGeometry => {
  const head = new THREE.SphereGeometry(1, 56, 24)
  head.rotateX(Math.PI / 2)
  const p = head.getAttribute('position')
  const col = new Float32Array(p.count * 3)
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i)
    const y = p.getY(i)
    // Seen from straight above: a white-hot core that sits forward of its middle, yellow round that, a deep orange skin, and a dark red edge where its side turns from the lens
    // (`core`: the white core's size, 1 as it was)
    const e = Math.hypot((x - F.core) / (x > F.core ? 1 - F.core : 1 + F.core), y) / core
    let c = blend(F.white, F.yellow, smooth((e - 0.16) / 0.3))
    c = blend(c, F.orange, smooth((e - 0.44) / 0.3))
    // The dark rim is no even line: it is thick here and thin there (a tenth to a third of the head's half width), and behind the middle it is broken, the orange running out to the edge in places
    const a = Math.atan2(y, x)
    const from = 1 - (F.rim[0] + (F.rim[1] - F.rim[0]) * (0.6 * round(a, 7, 701) + 0.4 * round(a, 17, 702)))
    const broken = x < -0.25 && round(a, 13, 703) < F.gap ? 0 : 1
    // (`lick`: a tongue of fire lifting off its upper or lower side at `at` along it, `high` of its half width, swept back; orange to its edge, no dark rim on it)
    const rise = lick ? Math.exp(-(((x - lick.at) / F.lick.wide) ** 2)) * Math.max(0, (lick.side * y) / Math.max(0.2, Math.sqrt(Math.max(0, 1 - x * x)))) ** 3 : 0
    c = blend(c, F.red, broken * smooth((e * core - from) / (1 - from)) * (1 - rise))
    col.set(c, i * 3)
    // A teardrop, fat in front: round ahead of its middle, drawn out and thinned behind it
    const thin = x < 0 ? 1 - F.taper * (-x) ** 1.3 : 1
    p.setXYZ(i, x * (x < 0 ? F.back : F.long) - (lick ? lick.high * rise * F.lick.back : 0), y * thin + (lick ? lick.side * lick.high * rise : 0), p.getZ(i) * thin)
  }
  head.setAttribute('color', new THREE.BufferAttribute(col, 3))
  return head
  }
  const head = makeHead(1, null)
  // (the head lives: six heads, the white core a fifth larger and smaller by turns, a lick lifting off the upper or the lower side at an unlike place on each; no two frames running show the same one. The critic, December 2, 10:37 AM MT)
  const heads = F.lick.at.map((at, v) => makeHead(v % 2 ? 1 - F.lick.core : 1 + F.lick.core, { side: F.lick.side[v]!, at, high: F.lick.high[v]! }))
  const f = fx()
  heavyMade = {
    head,
    heads,
    headMaterial: new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }),
    tail: fireGeometry(F.orange, F.red),
    inner: fireGeometry(F.yellow, F.orange),
    tailMaterial: new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, toneMapped: false, fog: false }),
    // What it lies over is multiplied by one less this colour: the blue goes, the red stays
    warmMaterial: boardOnly(new THREE.MeshBasicMaterial({ color: new THREE.Color(...F.cool), map: fallPicture(F.fall), blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.ZeroFactor, blendDst: THREE.OneMinusSrcColorFactor, transparent: true, depthWrite: false, toneMapped: false, fog: false }))
  }
  return heavyMade
}

// The fire of the hit's splash, of one stuff with the blast: no drawn outline. It is painted (not added as light), so that it keeps its colour over the pale keys, and it is soft: a white and yellow heart, orange round it that thins to nothing, torn and unequal.
// Two pictures, made once, in linear colour: a flame (fat near its root, wandering, torn more and more toward its point) and an ember (a round hot point with a short tail behind it). Along the picture's x: the root or the tail at 0.
// Two more, for the one-field film: a `heart` (the round hot middle of a burst: white and yellow, orange at its ragged edge) and a `body` (one body of fire: a root with a few tongues out of it, each broadest where it leaves the root, of unlike length, all inside a quarter turn, their outer third torn). There are three bodies, so the fire is not one shape from frame to frame.
export type FireKind = 'flame' | 'ember' | 'heart' | 'body0' | 'body1' | 'body2' | 'burst0' | 'burst1' | 'burst2'
// The heart of a written burst is no round ball (the critic and the Builder, December 2, 12:37 PM MT: one ball stamped twice on the frame where two bursts land): it is a broken mass, one large lump off its middle with one or two smaller ones torn half away from it, no two of a size. There are three, so that two bursts on one frame are not one shape.
// Each lump: where its middle is in the picture (-1 to 1 both ways), its half width, and how hot its middle is (above 1 it is white, about 0.8 yellow, 0.55 orange only).
export const BROKEN: [number, number, number, number][][] = [
  [[-0.16, 0.06, 0.95, 1.2], [0.5, -0.38, 0.58, 0.9], [0.42, 0.6, 0.38, 0.6]],
  [[0.14, -0.14, 0.9, 1.2], [-0.5, 0.34, 0.62, 0.95], [-0.52, -0.56, 0.34, 0.6], [0.66, 0.46, 0.3, 0.55]],
  [[-0.3, -0.04, 0.82, 1.15], [0.3, 0.16, 0.74, 1.05], [0.76, -0.34, 0.34, 0.6]]
]
// The large lump is cleft: a wedge cut into it from its edge at this angle (radians), `deep` of its half width and `wide` radians across, one for each of the three.
// `edge`: the dark edge of the large lump begins at this share of its half width, is full that much farther out and gone at the lump's own edge, is this strong, and this dense at its fullest; `dark` is its colour, the brown black of a burst's own smoke.
export const CLEFT = { at: [0.15, 3.0, 1.6], deep: 0.5, wide: 0.26, edge: [0.66, 0.1, 0.95, 0.85] as [number, number, number, number], dark: [0.2, 0.1, 0.06] as [number, number, number] }
// A body's tongues: `a` the radians off the picture's x, `long` its length (1 is the longest), `half` its half width where it leaves the root, `bend` how it curls, `off` where along the root it stands (lengths across, from the middle).
// The root is no round pad (the critic, December 2, 6:16 AM MT): it is a low broad bed along the cap's edge, `round` of a length to each side across the lean and `deep` along it, at `BODY.root` of the picture's width.
// Out of the bed stands one mass of fire, `mass` of a length high at its middle, its top uneven; the tongues are the tips that leave that mass, of unlike length, slant and curl. Tongues that stood apart down to the root read as a fork.
export const BODY = { root: 0.2, span: 1.25, round: 0.28, deep: 0.085, mass: 0.56, tongues: [
  [{ a: -0.2, long: 0.6, half: 0.13, bend: 0.5, off: -0.14 }, { a: -0.04, long: 1, half: 0.15, bend: 0.4, off: -0.04 }, { a: 0.1, long: 0.78, half: 0.13, bend: 0.3, off: 0.07 }, { a: 0.24, long: 0.5, half: 0.12, bend: 0.2, off: 0.16 }],
  [{ a: -0.26, long: 0.48, half: 0.12, bend: -0.2, off: -0.16 }, { a: -0.12, long: 0.8, half: 0.14, bend: -0.35, off: -0.08 }, { a: 0.04, long: 1, half: 0.15, bend: -0.45, off: 0.03 }, { a: 0.16, long: 0.66, half: 0.13, bend: -0.5, off: 0.11 }, { a: 0.3, long: 0.4, half: 0.11, bend: -0.3, off: 0.18 }],
  [{ a: -0.18, long: 0.7, half: 0.15, bend: 0.45, off: -0.1 }, { a: 0.02, long: 0.94, half: 0.16, bend: 0.3, off: 0.02 }, { a: 0.22, long: 0.54, half: 0.14, bend: -0.2, off: 0.13 }]
] as { a: number; long: number; half: number; bend: number; off: number }[][] }
const fireMade: Partial<Record<FireKind, THREE.DataTexture>> = {}
export function firePicture(kind: FireKind): THREE.DataTexture {
  const had = fireMade[kind]
  if (had) return had
  const F = FIREBALL
  const square = kind !== 'flame' && kind !== 'ember'
  const wide = 192
  const tall = square ? 192 : 72
  const data = new Uint8Array(wide * tall * 4)
  // Noise along the picture, `n` cells to its length
  const rough = (u: number, n: number, salt: number): number => {
    const t = u * n
    const i = Math.floor(t)
    const f = t - i
    const e = f * f * (3 - 2 * f)
    return hash01(i, 23, salt) * (1 - e) + hash01(i + 1, 23, salt) * e
  }
  // Noise over the picture, `nx` by `ny` cells
  const cloud = (u: number, v: number, nx: number, ny: number, salt: number): number => {
    const x = u * nx
    const y = (v * 0.5 + 0.5) * ny
    const ix = Math.floor(x)
    const iy = Math.floor(y)
    const fx = smooth(x - ix)
    const fy = smooth(y - iy)
    const at = (a: number, b: number): number => hash01(a, b, salt)
    return (at(ix, iy) * (1 - fx) + at(ix + 1, iy) * fx) * (1 - fy) + (at(ix, iy + 1) * (1 - fx) + at(ix + 1, iy + 1) * fx) * fy
  }
  for (let y = 0; y < tall; y++) for (let x = 0; x < wide; x++) {
    const u = (x + 0.5) / wide
    const v = ((y + 0.5) / tall) * 2 - 1
    let dense: number
    let heat: number
    let soot = 0
    let rim = 0
    let over = 0
    if (kind === 'flame') {
      // A flame: widest in its first third, tapering to a point, bent once; its outer half is torn across into two or three pieces; it is brightest at its root and falls off to its tip
      const mid = 0.3 * Math.sin(u * 3.1 + 0.4) * u
      const swell = u < 0.3 ? Math.sin((u / 0.3) * Math.PI * 0.5) ** 0.8 : (1 - (u - 0.3) / 0.7) ** 1.25
      const half = 0.8 * swell * (0.78 + 0.22 * (0.6 * rough(u, 5, v > mid ? 801 : 802) + 0.4 * rough(u, 13, v > mid ? 803 : 804)))
      const e = half > 0.01 ? Math.abs(v - mid) / half : 9
      // (the cuts across it lean and are ragged; none in its first half)
      const lean = u + 0.05 * v + 0.035 * (cloud(u, v, 9, 4, 811) - 0.5)
      const cut = Math.max(1 - Math.abs(lean - 0.6) / 0.035, 1 - Math.abs(lean - 0.78) / 0.04, 1 - Math.abs(lean - 0.9) / 0.03)
      const whole = 1 - smooth(cut / 0.7)
      const holes = smooth((0.55 * cloud(u, v, 6, 3, 813) + 0.45 * cloud(u, v, 14, 6, 812) - (0.62 * u - 0.12)) / 0.25)
      // (its edge is a long soft fall, as the blast's own glow has: no leaf with a rim)
      dense = (1 - smooth(e)) ** 1.4 * whole * (0.2 + 0.8 * holes)
      heat = dense * (1 - u) ** 1.5 * (1 - smooth((e - 0.15) / 0.75)) * 1.25
    } else if (kind === 'heart') {
      // The heart of a burst: round, its edge ragged; white in its middle, yellow, then a broad orange edge that thins out
      const a = Math.atan2(v, u * 2 - 1)
      const r = Math.hypot(u * 2 - 1, v) / (0.88 + 0.05 * Math.sin(a * 5 + 0.7) + 0.04 * Math.sin(a * 9 + 2.1) + 0.03 * Math.sin(a * 14 + 4))
      dense = (1 - smooth((r - 0.55) / 0.45)) * (0.82 + 0.18 * cloud(u, v, 7, 7, 823))
      heat = (1 - smooth(r / 0.92)) * 1.2
    } else if (kind === 'burst0' || kind === 'burst1' || kind === 'burst2') {
      // A broken heart: lumps of unlike size, each with its own ragged edge, run together where they touch and torn where they thin
      const kindN = kind === 'burst0' ? 0 : kind === 'burst1' ? 1 : 2
      const x0 = u * 2 - 1
      dense = 0
      heat = 0
      BROKEN[kindN]!.forEach(([cx, cy, half, hot], i) => {
        const a = Math.atan2(v - cy, x0 - cx)
        const r = Math.hypot(x0 - cx, v - cy) / (half * (0.84 + 0.1 * Math.sin(a * 3 + 0.9 + i * 2.1 + kindN) + 0.07 * Math.sin(a * 7 + 2.3 + i) + 0.04 * Math.sin(a * 13 + 4 + kindN * 1.7)) * (i ? 1 : 1 - CLEFT.deep * Math.exp(-((Math.atan2(Math.sin(a - CLEFT.at[kindN]!), Math.cos(a - CLEFT.at[kindN]!)) / CLEFT.wide) ** 2))))
        // (torn toward its edge: holes in its outer third, more of them on the small lumps)
        const holes = smooth((0.55 * cloud(u, v, 8, 8, 881 + kindN) + 0.45 * cloud(u, v, 17, 17, 884 + kindN) - 1.3 * (r - (i ? 0.5 : 0.66))) / 0.24)
        dense = Math.max(dense, (1 - smooth((r - 0.5) / 0.5)) * holes * (0.82 + 0.18 * cloud(u, v, 7, 7, 887 + kindN)))
        heat = Math.max(heat, (1 - smooth(r / 0.92)) * hot)
        // (the largest lump has a dark edge on the side away from its cleft, so that it has a lit side and a side in its own smoke: without it the lumps read as popcorn; the critic, December 2, 1:00 PM MT)
        // (it lies outside the fire, on the lump's thin outer rim, and does not take the fire's place: the burst is no weaker for it)
        if (i === 0) {
          soot = smooth((r - CLEFT.edge[0]) / CLEFT.edge[1]) * smooth((-Math.cos(a - CLEFT.at[kindN]!) - 0.1) / 0.6)
          rim = soot * (1 - smooth((r - CLEFT.edge[0] - CLEFT.edge[1]) / (1 - CLEFT.edge[0] - CLEFT.edge[1]))) * CLEFT.edge[3] * (0.6 + 0.4 * cloud(u, v, 9, 9, 890 + kindN))
        }
        else over = Math.max(over, 1 - smooth((r - 1) / 0.5))
      })
      // (dark only clear of the other lumps: none of it on a small lump or round it as a ring)
      soot *= 1 - over
      dense = Math.max(dense, rim * (1 - over))
    } else if (square) {
      // One body of fire. In lengths of its longest tongue: the root at 0, 0
      const T = BODY.tongues[kind === 'body0' ? 0 : kind === 'body1' ? 1 : 2]!
      const px = (u - BODY.root) * BODY.span
      const py = (v * BODY.span) / 2
      const rr = Math.hypot(px / BODY.deep, py / BODY.round)
      dense = (1 - smooth((rr - 0.5) / 0.5)) ** 1.2 * 0
      heat = 0
      // (the one mass the tongues leave: highest a little off its middle, its top uneven, another on each of the three pictures)
      const kindN = kind === 'body0' ? 0 : kind === 'body1' ? 1 : 2
      const across = py / BODY.round
      if (Math.abs(across) < 1) {
        const top = BODY.mass * (1 - Math.abs(across) ** 1.7) ** 0.75 * (0.7 + 0.3 * rough((across + 1) / 2, 5, 871 + kindN)) * (1 + 0.3 * across * (kindN - 1))
        const m = px >= 0 ? Math.max(px / Math.max(top, 0.002), 0.9 * Math.abs(across) ** 2.2) : Math.hypot(px / BODY.deep, 0.95 * Math.abs(across) ** 1.1)
        dense = Math.max(dense, (1 - smooth((m - 0.6) / 0.4)) ** 1.1)
        heat = Math.max(heat, (1 - smooth(m / 0.9)) * (px >= 0 ? 0.62 : 0.62 + 0.3 * (1 - Math.abs(across))))
      }
      T.forEach((q, i) => {
        const s0 = px * Math.cos(q.a) + (py - q.off) * Math.sin(q.a)
        const t0 = -px * Math.sin(q.a) + (py - q.off) * Math.cos(q.a)
        if (s0 < -0.02 || s0 > q.long) return
        const w = Math.max(0, s0) / q.long
        // (broadest where it leaves the root, wandering, its edge rough)
        const mid = q.bend * 0.22 * q.long * w * w + 0.03 * Math.sin(w * 9 + i * 2.3) * w
        const half = q.half * (1 - w) ** 0.75 * (0.8 + 0.2 * rough(w, 7, 830 + i * 2 + (t0 > mid ? 1 : 0)))
        const e = half > 0.004 ? Math.abs(t0 - mid) / half : 9
        // (its outer third is torn: holes, and a ragged cut or two across it)
        const lean = w + 0.4 * (t0 - mid) + 0.05 * (cloud(u, v, 11, 11, 840 + i) - 0.5)
        const cut = Math.max(1 - Math.abs(lean - 0.72) / 0.035, 1 - Math.abs(lean - 0.88) / 0.03)
        const holes = smooth((0.5 * cloud(u, v, 9, 9, 850 + i) + 0.5 * cloud(u, v, 19, 19, 860 + i) - (1.5 * (w - 0.6))) / 0.22)
        const torn = w > 0.6 ? (1 - smooth(cut / 0.7)) * holes : 1
        // (it rises out of the mass: no hard line where it begins)
        const mine = (1 - smooth(e)) ** 1.3 * torn * smooth((s0 + 0.02) / 0.14)
        dense = Math.max(dense, mine)
        heat = Math.max(heat, mine * (1 - w) ** 1.6 * (1 - smooth((e - 0.1) / 0.7)) * 0.95)
      })
    } else {
      const head = Math.hypot((u - 0.72) / 0.26, v / 0.86)
      const tail = u < 0.72 ? Math.abs(v) / (0.08 + 0.7 * (u / 0.72) ** 1.6) : 9
      dense = Math.max(1 - smooth(head), (1 - smooth(tail)) * smooth(u / 0.3) * 0.8)
      heat = (1 - smooth(head / 0.7)) * 0.9
    }
    let c = blend(F.orange, F.yellow, smooth((heat - 0.2) / 0.35))
    c = blend(c, F.white, smooth((heat - 0.72) / 0.25))
    // (the thinnest of it is a deeper orange, never a dark line)
    c = blend(blend(F.orange, F.red, 0.3), c, smooth(dense / 0.3))
    if (soot > 0) c = blend(c, CLEFT.dark, soot * CLEFT.edge[2])
    const alpha = Math.min(1, dense * (kind === 'flame' ? 1.6 : kind === 'ember' ? 2.8 : 1.9))
    data.set([Math.round(255 * c[0]), Math.round(255 * c[1]), Math.round(255 * c[2]), Math.round(255 * alpha)], (y * wide + x) * 4)
  }
  const tex = new THREE.DataTexture(data, wide, tall, THREE.RGBAFormat, THREE.UnsignedByteType)
  tex.magFilter = THREE.LinearFilter
  tex.minFilter = THREE.LinearFilter
  tex.colorSpace = THREE.NoColorSpace
  tex.needsUpdate = true
  fireMade[kind] = tex
  return tex
}

// The heat of a struck cap, in the cap's own shape: a pale middle that falls off to the cap's rounded edge, and nothing outside it. Grey; made once.
let capHeatMade: THREE.DataTexture | null = null
export function capHeat(): THREE.DataTexture {
  if (capHeatMade) return capHeatMade
  const size = 96
  const data = new Uint8Array(size * size * 4)
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const u = Math.abs(((x + 0.5) / size) * 2 - 1)
    const v = Math.abs(((y + 0.5) / size) * 2 - 1)
    const box = (u ** 5 + v ** 5) ** 0.2
    // (uneven: brightest in the middle, dark toward the edge, a little off centre so that it is no tile)
    const off = Math.hypot(((x + 0.5) / size) * 2 - 1 + 0.3, (((y + 0.5) / size) * 2 - 1 - 0.22) * 1.15)
    // (soft at its edge: it thins out from half way to the cap's edge; the critic, December 2, 6:16 AM MT)
    const g = Math.round(255 * (1 - smooth((box - 0.5) / 0.45)) * (0.1 + 0.9 * (1 - smooth(off / 1.05)) ** 1.4))
    data.set([g, g, g, 255], (y * size + x) * 4)
  }
  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat, THREE.UnsignedByteType)
  tex.magFilter = THREE.LinearFilter
  tex.minFilter = THREE.LinearFilter
  tex.colorSpace = THREE.NoColorSpace
  tex.needsUpdate = true
  capHeatMade = tex
  return tex
}

export interface HeavyBolt { tail: THREE.Mesh; inner: THREE.Mesh; warm: THREE.Mesh; colour: THREE.Color }

export function addHeavyBolt(root: THREE.Object3D, head: THREE.Mesh): HeavyBolt {
  const k = heavyKit()
  const f = fx()
  head.geometry = k.head
  head.material = k.headMaterial
  const tail = overlay(new THREE.Mesh(k.tail, k.tailMaterial), 4)
  const inner = overlay(new THREE.Mesh(k.inner, k.tailMaterial), 5)
  const warm = overlay(new THREE.Mesh(f.quad, k.warmMaterial), 1)
  root.add(warm, tail, inner)
  return { tail, inner, warm, colour: new THREE.Color() }
}

// The burst of a heavy blast lights what lies round it as the flying blast lights the caps under it, and stronger: the caps round it turn warm (their blue goes, a little red is added), nothing is blown white and nothing is darkened to the eye.
// It is `wide` px across (gone within one and a half keys of its middle) and lasts three film frames (`steps`: its strength on the frame of the burst and on the two after). The blast that strikes him is `hit` times as strong.
// It lies `over` px above the struck key's top: over the caps, and under the arrow, who stands a little higher and keeps his dark rim in front of it. `cool` is what it takes from what it lies over at its middle, `light` what it adds, in linear light.
// `lamp` is the real light of the burst, for the flanks the caps round it turn toward it: its height over the key, its power on the three frames, its reach.
// The warm paint of the fire (the blush round a flying blast and round a burst) stays on the board: it fades to nothing over the `band` px below the board's upper edge and none of it lies on the page above, where the page's small line stands (Builder, December 2, 8:00 AM MT). The scene's px are the page's px.
export const BOARD_ONLY = { band: 14 }
export function boardOnly<T extends THREE.Material>(m: T): T {
  m.onBeforeCompile = (shader) => {
    shader.uniforms.uEdge = { value: DECK.y }
    shader.uniforms.uBand = { value: BOARD_ONLY.band }
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying float vPageY;').replace('#include <begin_vertex>', '#include <begin_vertex>\n  vPageY = (modelMatrix * vec4(transformed, 1.0)).y;')
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uEdge;\nuniform float uBand;\nvarying float vPageY;').replace('#include <dithering_fragment>', 'gl_FragColor.rgb *= clamp((vPageY - uEdge) / uBand, 0.0, 1.0);\n#include <dithering_fragment>')
  }
  m.customProgramCacheKey = () => 'board-only'
  return m
}
// The page's small line above the board (`keyboard-note`) is not lit by the guns' fire (Builder, December 2, 8:00 AM MT: no px in that line's box changes by more than 8 levels): a light of a flying blast, of a burst or of a muzzle flash reaches no farther than `slack` times its distance to that line's box, `pad` px added round it.
export const NOTE = { id: 'keyboard-note', pad: 6, slack: 1 }
export function shortOfNote(ctx: RealContext, x: number, y: number, z: number, reach: number): number {
  const n = ctx.byId.get(NOTE.id)
  if (!n) return reach
  const dx = Math.max(n.x - NOTE.pad - x, 0, x - (n.x + n.w + NOTE.pad))
  const dy = Math.max(n.y - NOTE.pad - y, 0, y - (n.y + n.h + NOTE.pad))
  return Math.min(reach, Math.hypot(dx, dy, z) * NOTE.slack)
}
export const BURST = { wide: 310, steps: [1, 0.7, 0.35], hit: 1.5, over: 3.5, cool: [0, 0.2, 0.62] as [number, number, number], light: [0.16, 0.05, 0] as [number, number, number], lamp: { z: 20, power: 1.5, reach: 165, colour: [1, 0.5, 0.14] as [number, number, number] } }
export interface BurstWarm { mesh: THREE.Mesh; material: THREE.MeshBasicMaterial; cool: THREE.Mesh; coolMaterial: THREE.MeshBasicMaterial }

export function addBurstWarm(root: THREE.Object3D): BurstWarm {
  // (tested against what stands over the keys: the arrow is in front of this light and keeps his dark rim)
  const material = boardOnly(new THREE.MeshBasicMaterial({ map: heavyKit().warmMaterial.map, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, depthTest: true, toneMapped: false, fog: false }))
  const mesh = overlay(new THREE.Mesh(fx().quad, material), 2)
  mesh.visible = false
  const coolMaterial = boardOnly(heavyKit().warmMaterial.clone())
  coolMaterial.depthTest = true
  const cool = overlay(new THREE.Mesh(fx().quad, coolMaterial), 1)
  cool.visible = false
  root.add(cool, mesh)
  return { mesh, material, cool, coolMaterial }
}

// How strong the burst's light is `age` seconds after it: counted in whole film frames, so it is one strength inside a frame
export function burstStep(age: number): number {
  return BURST.steps[Math.floor(Math.max(0, age) * 60 + 0.5)] ?? 0
}

// (`wide`: its width, less than `BURST.wide` where the cap of M, Enter or Backspace is nearer than half of that)
export function poseBurstWarm(w: BurstWarm, x: number, y: number, z: number, age: number, alive: boolean, strong = 1, wide: number = BURST.wide): void {
  const k = Math.min(1, burstStep(age) * strong)
  w.mesh.visible = alive && k > 0 && wide > 1
  w.cool.visible = w.mesh.visible
  if (!w.mesh.visible) return
  w.mesh.position.set(x, y, z)
  w.mesh.scale.set(wide, wide, 1)
  w.material.color.setRGB(BURST.light[0] * k, BURST.light[1] * k, BURST.light[2] * k)
  w.cool.position.set(x, y, z)
  w.cool.scale.set(wide, wide, 1)
  w.coolMaterial.color.setRGB(BURST.cool[0] * k, BURST.cool[1] * k, BURST.cool[2] * k)
}

// `x`, `y`, `z` are the middle of the head in the bolt's own space (x along its flight), `r` its half width, `gone` the px it has flown from the muzzle, `born` its growth out of the muzzle (0 to 1), `age` its seconds, `speed` its px a second.
export function poseHeavyBolt(h: HeavyBolt, head: THREE.Mesh, sparks: THREE.InstancedMesh, x: number, y: number, z: number, r: number, gone: number, born: number, age: number, seed: number, speed: number, capBehind = Infinity, clear: (back: number, aside: number) => boolean = () => true): void {
  const F = FIREBALL
  // It leaves the muzzle short, nearly a ball, and is drawn out behind over `draw` seconds: its front stays where the blast's front was
  const drawn = (F.long + 1 + (F.back - 1) * smooth(age / F.draw)) / (F.long + F.back)
  head.scale.set(r * drawn, r, r)
  x += r * (1.3 - F.long * drawn)
  r *= drawn
  head.position.x = x
  // The tail never reaches back to the muzzle: it is a share of the way flown, so the flash at the muzzle and the fire of the blast are two things
  // (on the cap of M, Enter or Backspace, `capBehind` px behind the head, the tail is no longer than the drop itself: the critic, December 2, 9:34 AM MT)
  // (the drop is a little alive: its tail's length and its core's width change by about a fifth from one film frame to the next, the one up as the other goes down; the critic, December 2, 10:07 AM MT)
  const beat = Math.round(age * 60)
  const live = (salt: number, sign: number): number => 1 + sign * (beat % 2 ? F.alive : -F.alive) + F.alive * 0.6 * (hash01(beat, seed, salt) - 0.5)
  const long = Math.min(Math.max(F.tailShort * born * smooth(age / F.draw), Math.min(F.tail, gone * F.tailShare)) * live(47, 1), Math.max(0, capBehind - r * F.back * 0.7) + 2 * r)
  h.tail.position.set(x - r * F.back * 0.7, y, z)
  h.tail.scale.set(long, r * 0.5, r * 0.5)
  h.inner.position.set(x - r * F.back * 0.7, y, z + 1)
  h.inner.scale.set(long * F.inner, r * 0.28 * live(48, -1), r * 0.28 * live(48, -1))
  h.warm.position.set(x - r * 0.3, y, z - 6)
  h.warm.scale.set(F.warm * (0.4 + 0.6 * born), F.warm * (0.4 + 0.6 * born), 1)
  if (F.alive > 0) head.geometry = heavyKit().heads[(beat + Math.abs(Math.floor(seed))) % F.lick.at.length]!
  sparks.count = F.sparks + (F.alive > 0 ? 3 * F.shed.many[1] : 0)
  for (let i = 0; i < F.sparks; i++) {
    const phase = hash01(i, seed, 41)
    const span = F.life[0] + (F.life[1] - F.life[0]) * hash01(i, seed, 45)
    const turn = Math.floor(age / span + phase)
    const life = (age / span + phase) % 1
    const t = life * span
    const g = (salt: number): number => hash01(i + turn * 31, seed, salt)
    // It was thrown off the head `t` seconds ago, and the head has flown on since
    const back = speed * (F.left[0] + (F.left[1] - F.left[0]) * g(42)) * t
    const vy = (g(43) - 0.5) * 2 * F.side
    const vz = F.up[0] + (F.up[1] - F.up[0]) * g(44)
    const high = z + vz * t - (F.pull / 2) * t * t
    const lies = high <= F.floor
    // A spark is in flight for four to ten frames and is gone before it lies: none is left on a key. It is drawn out along its own way over the deck.
    const wide = age < 0.03 || lies || (turn < 1 && age < t) ? 0 : F.sizes[i % 3]! * (1 - life) ** 0.6
    const along = wide * (F.streak[0] + (F.streak[1] - F.streak[0]) * (1 - life))
    qz.setFromAxisAngle(axis.set(0, 0, 1), Math.atan2(vy, speed * (1 - (F.left[0] + (F.left[1] - F.left[0]) * g(42)))))
    sparks.setMatrixAt(i, m4.compose(v3.set(x - r * 0.4 - back, y + vy * t, Math.max(F.floor, high)), qz, w3.set(along, wide, wide)))
    const c = blend(F.young, F.old, lies ? 1 : life ** 0.8)
    sparks.setColorAt(i, h.colour.setRGB(c[0] / GLOW.chargeHigh[0], c[1] / GLOW.chargeHigh[1], c[2] / GLOW.chargeHigh[2]))
  }
  // The tail's shed sparks: born behind the tail on a film frame and left where they were born (the head flies on), each gone inside three frames; none on the cap of M, Enter or Backspace
  for (let n = 0; F.alive > 0 && n < 3 * F.shed.many[1]; n++) {
    const old = Math.floor(n / F.shed.many[1]), j = n % F.shed.many[1]
    const k = beat - old
    const g = (salt: number): number => hash01(j + k * 17, seed, salt)
    const many = F.shed.many[0] + Math.floor(hash01(k, seed, 61) * (F.shed.many[1] - F.shed.many[0] + 1))
    const life = F.shed.life[0] + Math.floor(g(62) * (F.shed.life[1] - F.shed.life[0] + 1))
    const u = F.shed.along[0] + (F.shed.along[1] - F.shed.along[0]) * g(63)
    // (how far behind the head it lies now: where on the tail it was born, and the way the head has flown since, less the little it was carried on)
    const behind = r * F.back * 0.7 + long * u + (speed / 60) * old * (1 - F.shed.carry)
    const size = k < 2 || j >= many || old >= life || behind > gone - 8 || behind > capBehind - 6 ? 0 : (F.shed.size[0] + (F.shed.size[1] - F.shed.size[0]) * g(64)) * (1 - 0.3 * old)
    // (thrown off to one side at an angle, and flown on that way since)
    const side = g(65) < 0.5 ? -1 : 1
    const turn = side * (F.shed.turn[0] + (F.shed.turn[1] - F.shed.turn[0]) * g(66))
    const flown = (F.shed.out[0] + (F.shed.out[1] - F.shed.out[0]) * g(68)) * (old + 0.6)
    const off = side * r * F.shed.side * g(69) + Math.sin(turn) * flown
    qz.setFromAxisAngle(axis.set(0, 0, 1), -turn)
    // (`clear`: whether a place `back` px behind the head and `aside` px off its line is free of the caps of M, Enter and Backspace, on either side)
    const seen = size > 0 && clear(behind + Math.cos(turn) * flown, Math.abs(off)) ? size : 0
    sparks.setMatrixAt(F.sparks + n, m4.compose(v3.set(x - behind - Math.cos(turn) * flown, y + off, z + 2), qz, w3.set(seen * F.shed.long, seen, seen)))
    const tone = F.shed.tones[Math.floor(g(67) * 3) % 3]!
    const c = blend(tone, F.shed.tones[2]!, old / 4)
    sparks.setColorAt(F.sparks + n, h.colour.setRGB(c[0] / GLOW.chargeHigh[0], c[1] / GLOW.chargeHigh[1], c[2] / GLOW.chargeHigh[2]))
  }
  sparks.instanceMatrix.needsUpdate = true
  if (sparks.instanceColor) sparks.instanceColor.needsUpdate = true
}
