// The boss scene of the live site as a video: the record the page plays a given video by, and the video cut into pieces.
//   node tools/boss-video.mjs                      run the scene, write src/pages/step4/video/manifest.json and states.json
//   node tools/boss-video.mjs --given boss.mp4=<path> [--given boss.small.mp4=<path>]   also check each given file against the table and cut it into pieces
// The files, their sizes and the frames of the join in and the hand-back are read from src/pages/step4/video/table.ts. The pieces are not kept in the repo, as step 3's are not.
import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { at, config, writeJson } from './lib/paths.mjs'
import { logic } from './lib/logic.mjs'

const cfg = config()
const out = at('src', 'pages', 'step4', 'video')
const PART_SHARE = 0.8
const partBytes = Math.floor(cfg.host.maxFileMb * PART_SHARE * 1048576)
const given = new Map()
for (let i = 2; i < process.argv.length; i++) if (process.argv[i] === '--given') {
  const [name, ...rest] = String(process.argv[++i]).split('=')
  given.set(name, path.resolve(rest.join('=')))
}

const L = await logic()
try {
  const st = await L.load('/src/stage/stage.ts')
  const c = await L.load('/src/config.ts')
  const cues = await L.load('/src/boss/film/cues.ts')
  const pages = (await L.load('/src/pages/index.ts')).pages
  const { BOSS_VIDEO: T } = await L.load('/src/pages/step4/video/table.ts')
  const fps = c.config.film.fps
  const per = c.stepHz / fps
  const first = Math.round(c.unitStart(T.unit) * fps)
  const frames = Math.round(c.config.film.units.find((u) => u.id === T.unit).seconds * fps)
  const stage = new st.Stage({ mode: 'film', flow: st.filmFlow(T.unit), pages, driver: new st.ScriptDriver(), film: st.filmOptions(T.unit) })
  const marks = {}
  const gags = []
  const mark = (frame) => ({ frame, step: stage.step, hash: stage.hash() })
  for (let f = first; f < first + frames; f++) {
    if (f === T.joinFrame) marks.from = { join: mark(f), state: { page: stage.page.save(), cursor: stage.cursor.save() } }
    if (f === T.standFrame) marks.stand = { join: mark(f), state: { page: stage.page.save(), cursor: stage.cursor.save() } }
    cues.setFilmFrame(f)
    stage.advance(per)
    const g = stage.page.gag()
    if (f >= T.joinFrame && (!gags.length || gags[gags.length - 1].id !== g)) gags.push({ frame: f, id: g })
  }
  cues.setFilmFrame(null)
  if (!marks.from || !marks.stand) throw new Error('The table names a frame the scene does not have')
  const turn = stage.events.find((e) => e.name === 'page-turn')
  if (!turn || first + Math.round(turn.step / per) !== T.turnFrame) throw new Error(`The film turns its page at frame ${turn ? first + turn.step / per : 'none'}, the table says ${T.turnFrame}`)
  const tick = stage.events.find((e) => e.name === 'checkbox')
  if (!tick || tick.step >= marks.from.join.step) throw new Error('The join in is not after the tick of the box')
  const events = stage.events.filter((e) => e.step >= marks.from.join.step && e.name !== 'page-turn').map((e) => ({ at: e.step - marks.from.join.step, name: e.name, x: Number(e.x.toFixed(2)), y: Number(e.y.toFixed(2)), hits: e.hitsCursor === true }))
  const files = []
  for (const f of T.files) {
    const file = given.get(f.file)
    const kept = fs.existsSync(path.join(out, 'manifest.json')) ? JSON.parse(fs.readFileSync(path.join(out, 'manifest.json'), 'utf8')).files.find((x) => x.file === f.file) : null
    if (!file) {
      if (kept) files.push(kept)
      continue
    }
    const p = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-count_packets', '-show_entries', 'stream=codec_name,width,height,r_frame_rate,nb_read_packets,pix_fmt,color_range,color_space', '-show_entries', 'format=duration', '-of', 'json', file], { encoding: 'utf8' }))
    const s = p.streams[0]
    const [n, d] = s.r_frame_rate.split('/').map(Number)
    const rate = n / d
    const pictures = Number(s.nb_read_packets)
    const sound = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'a', '-show_entries', 'stream=codec_name', '-of', 'json', file], { encoding: 'utf8' })).streams.length > 0
    const needs = Math.ceil(((T.lastFrame - f.first + 1) / fps) * f.fps)
    const problems = []
    if (s.width !== f.width || s.height !== f.height) problems.push(`it is ${s.width}x${s.height}, the table says ${f.width}x${f.height}`)
    if (Math.abs(rate - f.fps) > 1e-6) problems.push(`it has ${rate} pictures a second, the table says ${f.fps}`)
    if (pictures < needs) problems.push(`it has ${pictures} pictures, the frames of the table need ${needs}`)
    if (sound) problems.push('it has sound: the video of the site is silent')
    if (problems.length) throw new Error(`${f.file}: ${problems.join('; ')}`)
    const whole = fs.readFileSync(file)
    for (const old of fs.readdirSync(out)) if (old.startsWith(`${f.file}.`) && old.endsWith('.part')) fs.rmSync(path.join(out, old))
    const parts = []
    for (let k = 0; k * partBytes < whole.length; k++) {
      parts.push(`${f.file}.${k}.part`)
      fs.writeFileSync(path.join(out, parts[k]), whole.subarray(k * partBytes, Math.min(whole.length, (k + 1) * partBytes)))
    }
    files.push({ file: f.file, parts, codec: s.codec_name, width: s.width, height: s.height, fps: rate, pictures, seconds: Number((pictures / rate).toFixed(3)), bytes: whole.length, megabytes: Number((whole.length / 1e6).toFixed(1)), pixelFormat: s.pix_fmt, colour: { range: s.color_range ?? 'unknown', matrix: s.color_space ?? 'unknown' } })
    if ((s.color_space ?? 'unknown') !== 'bt709' || (s.color_range ?? 'unknown') !== 'tv') console.log(`${f.file}: its colour is not tagged BT.709 limited range (range ${s.color_range ?? 'unknown'}, matrix ${s.color_space ?? 'unknown'}): a browser guesses, and the picture may not match the page; step 3's file is tagged`)
    console.log(`${f.file}: ${s.codec_name} ${s.width}x${s.height}, ${rate} pictures a second, ${pictures} pictures, ${(pictures / rate).toFixed(3)} s, ${(whole.length / 1e6).toFixed(1)} MB in ${parts.length} pieces of at most ${(partBytes / 1048576).toFixed(1)} MiB`)
  }
  writeJson(path.join(out, 'manifest.json'), { unit: T.unit, fps, stepHz: c.stepHz, first, from: marks.from.join, stand: marks.stand.join, turn: { frame: T.turnFrame, step: turn.step }, last: { frame: T.lastFrame, step: (T.lastFrame - first) * per }, gags, events, files })
  fs.writeFileSync(path.join(out, 'states.json'), JSON.stringify({ from: marks.from.state, stand: marks.stand.state }) + '\n')
  const sum = files.reduce((t, f) => t + f.bytes, 0)
  console.log(`join in: film frame ${marks.from.join.frame}, step ${marks.from.join.step}, hash ${marks.from.join.hash}`)
  console.log(`hand-back: film frame ${marks.stand.join.frame}, step ${marks.stand.join.step}, hash ${marks.stand.join.hash}`)
  console.log(`events relayed: ${events.length}; gags: ${gags.map((g) => `${g.frame} ${g.id}`).join(', ')}`)
  console.log(`tick to hand-back ${((marks.stand.join.step - marks.from.join.step) / c.stepHz).toFixed(2)} s, to the last frame ${((T.lastFrame - T.joinFrame) / fps).toFixed(2)} s; live.boss.maxSeconds ${cfg.live.boss.maxSeconds}`)
  console.log(`the site ships ${(sum / 1e6).toFixed(1)} MB of this video; the host takes ${cfg.host.maxFileMb} MB a file and ${cfg.host.maxShippedMb} MB in all`)
} finally { await L.close() }
