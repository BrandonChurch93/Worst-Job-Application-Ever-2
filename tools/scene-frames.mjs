// Draws frames of a scene that is a page of its own (src/scenes), for its builders: it lays the switch, builds if the source has changed, draws, and puts the switch back as it was.
//
//   node tools/scene-frames.mjs --scene fight --seq s2 --out /tmp/s2                  every sixth frame of a sequence
//   node tools/scene-frames.mjs --scene fight --from 9.1 --to 11.1 --step 1 --out DIR   a span between two places of the scene's clock
//   node tools/scene-frames.mjs --scene fight --from 0 --to 240 --out DIR --film        a span of the scene's own frames, and a silent film of it
//   node tools/scene-frames.mjs --scene fight --film-frames 12832,12833 --out DIR       frames of the whole film, by the film's own count
//
// --step: every how many frames (6). --tier (draft), --format (preview: 960 by 540; hd). --film: also DIR/span.mp4 at the frames' own rate.
// --settings FILE: the settings the scene is switched on over (tools/scenes/thursday.json: Thursday's settings, on which the scenes' places were measured).
// --list: say where the scene lies and stop.
// --track FILE (with --film): the scene's track, a sound file that lies outside git, laid under span.mp4 from the second of it that sounds on the span's
// first frame. No sound file goes into git.
// --drop 45 or --drop 1,2,3,4,45 (the fight): the bars the clock drops for this run. The clock's cut.json and table.ts are written for the run by the
// keeper's own generator and are as they were once it ends.
// The frames of the old film after the scene are drawn by a fresh page: when a list of --film-frames holds a frame after the scene behind an earlier one,
// the page is closed and opened anew before it, since a part first made in an earlier frame changes those frames by one level.
// The switch file src/film-order.json is laid while this runs and is as it was once it ends: a switch that is on is never left in the tree and never
// committed. Run one of these at a time in a tree, and no test beside it.
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { args, at, readJson } from './lib/paths.mjs'
import { openSession, readCanvas } from './lib/capture.mjs'
import { builtSetting } from './lib/hashes.mjs'
import { switchWords } from './lib/switch-words.mjs'

const a = args()
const stop = (m) => { console.error(`scene-frames: ${m}`); process.exit(1) }
const id = typeof a.scene === 'string' ? a.scene : stop('--scene NAME is needed')
const step = a.step === undefined ? 6 : Number(a.step)
if (!Number.isInteger(step) || step < 1) stop('--step is a whole number of frames, 1 or more')
const out = typeof a.out === 'string' ? a.out : a.list ? null : stop('--out DIR is needed')

// The switch is laid for the build and the draw (a session builds when the source is not what dist was built from) and put back when the run ends,
// however it ends.
const file = at('src', 'film-order.json')
const was = fs.readFileSync(file, 'utf8')
const committed = JSON.parse(was).scenes ?? {}
if (!committed[id]) stop(`src/film-order.json has no scene called "${id}"`)
const settings = readJson(typeof a.settings === 'string' ? a.settings : at('tools', 'scenes', 'thursday.json'))
const scenes = Object.fromEntries(Object.entries({ ...committed, ...(settings.scenes ?? {}) }).map(([k, v]) => [k, { ...v, on: k === id ? true : v.on }]))
// The bars the clock drops for this run: the keeper's generator writes the table from cut.json with them, and both files are put back at the end.
const clock = at('src', 'scenes', id, 'clock')
const kept = a.drop === undefined ? null : ['cut.json', 'table.ts'].map((f) => [path.join(clock, f), fs.readFileSync(path.join(clock, f), 'utf8')])
const back = () => {
  fs.writeFileSync(file, was)
  for (const [f, text] of kept ?? []) fs.writeFileSync(f, text)
}
process.on('exit', back)
for (const sig of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(sig, () => process.exit(1))
fs.writeFileSync(file, JSON.stringify({ ...settings, scenes }, null, 2) + '\n')
if (kept) {
  const dropped = String(a.drop).split(',').map(Number)
  if (dropped.some((b) => !Number.isInteger(b))) stop('--drop takes bar numbers, as 45 or 1,2,3,4,45')
  fs.writeFileSync(kept[0][0], JSON.stringify({ ...JSON.parse(kept[0][1]), dropped }, null, 1) + '\n')
  const g = spawnSync('node', [path.join(clock, 'generate.mjs')], { cwd: at(), stdio: ['ignore', 'ignore', 'inherit'] })
  if (g.status !== 0) stop('the clock could not be generated with these bars dropped')
  console.log(`scene-frames: the clock drops bar ${dropped.join(', ')} for this run`)
}

const open = () => openSession({ format: String(a.format ?? 'preview'), assets: 'full' })
const tier = String(a.tier ?? 'draft')
let session = await open()
const moments = readJson(at('config', 'showcase.json')).tiers?.[tier]?.samplesPerFrame
console.log(`scene-frames: THIS DRAW IS ${builtSetting(at()).toUpperCase()} (the fire setting of the build in dist/), tier ${tier}, ${moments ?? 'an unknown count of'} moments a frame`)
const words = switchWords(at(), id)
console.log(`scene-frames: ${words.home ? `the switch file ${words.home} holds ${words.held.length} words` : 'this scene has no switch file'}; ${words.lacking.length} WORDS READ AND LACKING${words.lacking.length ? `: ${words.lacking.map((l) => l.word).join(', ')}` : ''}; ${words.unread.length} reads by a key the text does not show (this reads the source as text and can miss a new way of writing a read)`)
let frames = []
let trackAt = null
try {
  const all = await session.page.evaluate(() => window.showcase.scenes())
  const scene = all.find((s) => s.id === id)
  if (!scene) stop(`the built site does not have the scene "${id}" switched on`)
  const place = async (v) => (/^-?\d+$/.test(String(v)) ? Number(v) : session.page.evaluate(([s, p]) => window.showcase.scenePlace(s, p), [id, String(v)]))
  console.log(`scene-frames: "${id}" lies on frames ${scene.first} to ${scene.first + scene.frames - 1} of the film, ${scene.frames} of its own (0 to ${scene.frames - 1})`)
  for (const s of scene.spans) console.log(`scene-frames:   ${s.id} ${s.name}: ${s.first} to ${s.until - 1}`)
  if (!a.list) {
    if (typeof a['film-frames'] === 'string') frames = a['film-frames'].split(',').map(Number)
    else {
      const seq = typeof a.seq === 'string' ? scene.spans.find((s) => s.id === a.seq) ?? stop(`no sequence "${a.seq}"`) : null
      const from = seq ? seq.first : a.from === undefined ? 0 : await place(a.from)
      const to = seq ? seq.until - 1 : a.to === undefined ? scene.frames - 1 : await place(a.to)
      if (from < 0 || to >= scene.frames || to < from) stop(`frames ${from} to ${to} are not frames of the scene's picture`)
      for (let n = from; n <= to; n += step) frames.push(scene.first + n)
      if (scene.trackSecondsAtZero !== null) trackAt = scene.trackSecondsAtZero + from / readJson(at('config', 'showcase.json')).film.fps
    }
    fs.mkdirSync(out, { recursive: true })
    // No draw runs from an earlier frame into the old film's frames after the scene: those are drawn by a fresh page.
    const after = scene.first + scene.frames
    let earlier = false
    for (const f of frames) {
      if (f >= after && earlier) {
        await session.close()
        session = await open()
        earlier = false
        console.log(`scene-frames: a fresh page for ${f}, a frame of the old film after the scene`)
      }
      if (f < after) earlier = true
      await session.page.evaluate(async ([n, t]) => {
        window.showcase.setDiagnostic('beauty')
        await window.showcase.renderFilmFrame(n, t)
      }, [f, tier])
      fs.writeFileSync(path.join(out, `f${String(f).padStart(6, '0')}.png`), await readCanvas(session.page))
      console.log(`scene-frames: drew ${f}${f >= scene.first && f < scene.first + scene.frames ? ` (the scene's ${f - scene.first})` : ''}`)
    }
  }
} finally {
  await session.close()
}
if (a.film && frames.length) {
  const fps = readJson(at('config', 'showcase.json')).film.fps
  const film = path.join(out, 'span.mp4')
  const picture = ['-framerate', `${fps}/${step}`, '-pattern_type', 'glob', '-i', path.join(out, 'f*.png')]
  const coded = ['-c:v', 'libx264', '-crf', '20', '-pix_fmt', 'yuv420p']
  const track = typeof a.track === 'string' ? a.track : null
  if (track && trackAt === null) stop('--track goes with a span of a scene that has a track (not with --film-frames)')
  if (track && trackAt < 0) stop('the span starts before the first second of the track')
  const sound = track ? ['-ss', trackAt.toFixed(6), '-t', ((frames.length * step) / fps).toFixed(6), '-i', track, '-map', '0:v', '-map', '1:a', '-c:a', 'aac', '-b:a', '192k'] : []
  const r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', ...picture, ...sound, ...coded, film], { stdio: 'inherit' })
  if (r.status !== 0) stop('ffmpeg could not lay the film')
  console.log(`scene-frames: ${film}${track ? `, with the track from its second ${trackAt.toFixed(3)}` : ''}`)
}
process.exit(0)
