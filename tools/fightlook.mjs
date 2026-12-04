import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'
import { at, args } from './lib/paths.mjs'
import { openLook } from './fightlook-lib.mjs'

const a = args()
const top = (cx, cy, zoom) => ({ cx, cy, zoom })
const low = (cx, cy, zoom, pitch = 52, yaw = 0) => ({ cx, cy, zoom, pitch, yaw })
const row = (layer, places, cam) => places.map((place) => ({ label: place, layer, place, cam }))
const SETS = {
  s1: { cols: 4, w: 640, h: 360, shots: [...row('s1', ['5.1', '5.3', '6.1', '6.3', '6.4+', '7.1', '7.1+', '7.2', '7.2+', '7.4', '8.1', '8.1+', '8.2', '8.3', '8.4', '9.1'], top(960, 540, 1))] },
  s1near: { cols: 4, w: 640, h: 360, shots: [...row('s1', ['6.4+', '7.1', '7.1+', '7.2', '7.2+', '8.1', '8.1+', '9.1'], low(1150, 560, 2.2))] },
  s5: { cols: 4, w: 640, h: 360, shots: [...row('s5', ['33.1', '33.1+', '33.2+', '33.3+', '33.4+', '34.1', '34.4', '34.4+'], top(1040, 550, 2.4)), ...row('s5', ['33.1', '33.2+', '33.3+', '33.4+', '34.1', '34.3', '34.4+', '35.1'], low(1040, 550, 2.2))] },
  forms: { cols: 4, w: 640, h: 360, shots: [7818, 9000, 9300, 9500].flatMap((borrow) => [
    { label: `old frame ${borrow}, stage 0, calm`, layer: 's1', place: '9.1', borrow, stage: 0, more: { eye: 1 }, cam: low(1150, 560, 2, 50, -35) },
    { label: `old frame ${borrow}, stage 0, calm`, layer: 's1', place: '9.1', borrow, stage: 0, more: { eye: 1 }, cam: top(1150, 560, 2.2) }
  ]) },
  turn: { cols: 4, w: 640, h: 360, shots: [180, 135, 90, 0].flatMap((deg) => [
    { label: `heading ${deg}, glass 0.5, bores lit`, layer: 's5', place: '33.1', heading: (deg * Math.PI) / 180, more: { glass: 0.5, sag: 0, bores: [1, 1, 1], white: 1, core: 1 }, cam: low(1040, 550, 2, 50, -35) },
    { label: `heading ${deg}, glass 1`, layer: 's5', place: '33.1', heading: (deg * Math.PI) / 180, more: { glass: 1, sag: 0 }, cam: top(1040, 550, 2.2) }
  ]) },
  round1: { cols: 4, w: 640, h: 360, shots: [
    ...[[0, 0, 0], [1, 0, 0], [1, 1, 0], [1, 0, 0.3], [1, 0, 0.6], [0, 0, 1]].map(([hover, press, glass]) => ({ label: `hover ${hover} press ${press} glass ${glass}`, layer: 's1', place: '9.1', more: { hover, press, glass }, cam: low(1150, 560, 3.2, 38, -60) })),
    ...[1, 1.35, 2, 0.5].map((eye) => ({ label: `eye ${eye}`, layer: 's1', place: '9.1', more: { eye }, cam: low(1150, 560, 2.2, 78, -90) }))
  ] },
  lid: { cols: 4, w: 640, h: 360, shots: [
    ...[0, 0.4, 0.7, 1].map((glass) => ({ label: `glass ${glass}`, layer: 's5', place: '33.1', more: { glass, sag: 0 }, cam: top(1040, 550, 5) })),
    ...[0, 0.5, 1].map((glass) => ({ label: `glass ${glass}`, layer: 's5', place: '33.1', more: { glass, sag: 0 }, cam: low(1040, 550, 4, 40, 25) })),
    { label: 'hover 1, glass 0', layer: 's5', place: '33.1', more: { glass: 0, sag: 0, hover: 1 }, cam: top(1040, 550, 5) },
    ...['33.4+', '34.3', '34.4', '34.4+'].map((place) => ({ label: place, layer: 's5', place, cam: top(1040, 550, 5) })),
    { label: 'press 1, glass 0', layer: 's5', place: '33.1', more: { glass: 0, sag: 0, hover: 1, press: 1 }, cam: low(1040, 550, 4, 40, 25) },
    { label: 'film lens, glass 1', layer: 's5', place: '33.1', cam: top(960, 540, 1) }
  ] },
  word: { cols: 4, w: 640, h: 360, shots: [[1, 'cannon locked down (the old body at rest)'], [0.45, 'cannon stood up at the back (old body, turret 0.45)'], [0.7, 'cannon half way down (turret 0.7)'], [0, 'cannon stowed (turret 0)']].flatMap(([turret, label]) => [
    { label: `${label}, high eye`, layer: 's1', place: '9.1', turret, more: { glass: 0 }, cam: low(1150, 560, 2.4, 38, -50) },
    { label: `${label}, straight down`, layer: 's1', place: '9.1', turret, more: { glass: 0 }, cam: top(1150, 560, 2.4) }
  ]) },
  inside: { cols: 3, w: 640, h: 360, shots: [[0, 'turret 0 (inside)'], [0.01, 'turret 0.01'], [0.16, 'turret 0.16 (hatch slid)']].flatMap(([turret, label]) => [
    { label: `${label}, straight down`, layer: 's1', place: '9.1', turret, more: { glass: 0 }, cam: top(1150, 560, 2.4) }
  ]).concat([[0, 'turret 0 (inside)']].flatMap(([turret, label]) => [
    { label: `${label}, straight down, near the hatch`, layer: 's1', place: '9.1', turret, more: { glass: 0 }, cam: top(1270, 560, 6) },
    { label: `${label}, high eye from the rear`, layer: 's1', place: '9.1', turret, more: { glass: 0 }, cam: low(1230, 560, 4, 40, 90) },
    { label: `${label}, high eye from the side`, layer: 's1', place: '9.1', turret, more: { glass: 0 }, cam: low(1200, 560, 3.2, 40, 0) }
  ])) },
  dark: { cols: 2, w: 700, h: 394, shots: [{ label: '34.1 straight down', layer: 's5', place: '34.1', cam: top(1040, 550, 3.6) }, { label: '34.1 low', layer: 's5', place: '34.1', cam: low(1040, 550, 3.2) }, { label: '34.1 low from the rear', layer: 's5', place: '34.1', cam: low(1040, 550, 3.2, 50, 100) }, { label: '34.1 low from the front', layer: 's5', place: '34.1', cam: low(1040, 550, 3.2, 50, -100) }] },
  roar: { cols: 4, w: 640, h: 360, shots: [[271, '7.2+'], [336, '8.1 less 7'], [343, '8.1'], [348, '8.1 and 5'], [357, '8.1+'], [371, '8.2'], [386, '8.2+'], [400, '8.3'], [414, '8.3+'], [429, '8.4'], [443, '8.4+'], [456, '9.1 less 1']].map(([frame, label]) => ({ label, layer: 's1', frame, cam: low(1050, 560, 1.7, 62, -70) })).concat([[257, '7.2'], [271, '7.2+'], [348, '8.1 and 5'], [357, '8.1+'], [386, '8.2+'], [414, '8.3+'], [429, '8.4'], [456, '9.1 less 1']].map(([frame, label]) => ({ label: `${label}, straight down`, layer: 's1', frame, cam: top(960, 540, 1) }))) },
  oldroar: { cols: 4, w: 640, h: 360, shots: [9106, 9114, 9119, 9123, 9130, 9145, 9155, 9163].map((borrow) => ({ label: `old frame ${borrow}, stage 0`, layer: 's1', place: '9.1', borrow, stage: 0, more: { eye: 1 }, cam: low(1050, 560, 1.7, 62, -70) })).concat([9106, 9119, 9130, 9155].map((borrow) => ({ label: `old frame ${borrow}, stage 0, straight down`, layer: 's1', place: '9.1', borrow, stage: 0, more: { eye: 1 }, cam: top(960, 540, 1) }))) },
  kit: { cols: 4, w: 640, h: 360, shots: [
    ...[0, 0.5, 1].map((glass) => ({ label: `glass ${glass}`, layer: 's5', place: '33.1', more: { glass, sag: 0 }, cam: low(1040, 550, 2.6, 50, 25) })),
    { label: 'guard on', layer: 's5', place: '33.1', more: { glass: 1, guard: true, sag: 0 }, cam: low(1040, 550, 2.6, 50, 25) },
    ...[0, 0.1, 0.3, 0.7].map((burst) => ({ label: `burst ${burst} s`, layer: 's5', place: '35.1', more: { burst }, cam: low(1040, 550, 1.5, 55, 0) })),
    ...[[0, 0, 0], [1, 0, 0], [1, 1, 0], [1, 1, 1]].map((bores) => ({ label: `bores ${bores.join(' ')}`, layer: 's5', place: '33.1', more: { bores, sag: 0 }, cam: low(1040, 550, 2.6, 62, -90) })),
    ...[0, 0.3, 1].map((white) => ({ label: `white ${white}`, layer: 's5', place: '35.1', more: { white, core: Math.max(white, 0) }, cam: low(1040, 550, 2.4, 50, 0) })),
    { label: 'roar 1', layer: 's1', place: '8.2', more: { roar: 1 }, cam: low(1150, 560, 2.2, 50, -60) }
  ] }
}
const WHERE = [...(a.points ? String(a.points).split(';') : []), '0,0,172', '0,0,196', '0,0,211', '-521,0,268', '-521,0,170', '0,0,170', '295,0,170', '-295,0,170', '0,127,170', '0,-127,170', '295,0,131']
const names = a._ && a._.length ? a._ : a.where ? [] : ['s1']
const outDir = at('out', 'work', 'fightlook')
fs.mkdirSync(outDir, { recursive: true })
const look = await openLook()
try {
  for (const name of names) {
    const set = SETS[name]
    if (!set) throw new Error(`No set called "${name}". Sets: ${Object.keys(SETS).join(', ')}`)
    const t0 = Date.now()
    const tiles = []
    for (const [i, shot] of set.shots.entries()) {
      const { png, stats } = await look.render({ ...shot, width: set.w, height: set.h, tier: a.tier || 'draft' })
      const tag = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${set.w}" height="30"><rect width="${set.w}" height="30" fill="#16181d"/><text x="10" y="21" font-family="sans-serif" font-size="17" fill="#e8e6e0">${shot.layer} ${shot.label}${stats.frame === null ? '' : `, frame ${stats.frame.toFixed(1)}`}</text></svg>`)
      tiles.push({ input: await sharp(png).resize(set.w, set.h).png().toBuffer(), left: (i % set.cols) * set.w, top: Math.floor(i / set.cols) * (set.h + 30) + 30 })
      tiles.push({ input: tag, left: (i % set.cols) * set.w, top: Math.floor(i / set.cols) * (set.h + 30) })
    }
    const rows = Math.ceil(set.shots.length / set.cols)
    const file = path.join(outDir, `${name}.png`)
    const sheet = await sharp({ create: { width: set.cols * set.w, height: rows * (set.h + 30), channels: 3, background: '#16181d' } }).composite(tiles).png().toBuffer()
    await sharp(sheet).resize({ width: 1400 }).png().toFile(file)
    console.log(`${name}: ${path.relative(at(), file)} in ${((Date.now() - t0) / 1000).toFixed(1)} s`)
  }
  if (a.where) { await look.render({ layer: 's5', place: String(a.where), heading: a.heading === undefined ? undefined : (Number(a.heading) * Math.PI) / 180, cam: top(960, 540, 1), width: 320, height: 180 }); console.log(JSON.stringify(await look.where(WHERE))) }
  if (look.problems.length) console.log(`the page reported:\n- ${[...new Set(look.problems)].join('\n- ')}`)
} finally {
  await look.close()
}
