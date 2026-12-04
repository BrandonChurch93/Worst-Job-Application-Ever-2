import fs from 'node:fs'
import { createServer } from '/home/user/workspace/wjae/node_modules/vite/dist/node/index.js'
import { at as path } from '/home/user/workspace/wjae/tools/lib/paths.mjs'
const server = await createServer({ root: path(), configFile: path('vite.config.ts'), server: { middlewareMode: true, hmr: false, watch: null, ws: false }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true, include: [] } })
const load = (file) => server.ssrLoadModule(file)
const close = () => server.close()
const view = JSON.parse(process.argv[2]); const sets = JSON.parse(process.argv[3])
const { VIEWS } = await load('/src/pages/step3/views.ts')
if (view.eye) VIEWS.storm.eye = view.eye
if (view.at) VIEWS.storm.at = view.at
const metrics = await load('/src/shell/metrics.ts')
for (const name of metrics.FONTS) metrics.registerFont(name, JSON.parse(fs.readFileSync(path('public', 'fonts', `${name}.json`), 'utf8')))
const { preparePages } = await load('/src/pages/index.ts')
await preparePages()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const { projectPage } = await load('/src/stage/camera.ts')
const { STORM } = await load('/src/pages/step3/storm.ts')
for (const set of sets) {
  Object.assign(STORM, set)
  const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
  const trav = [], wide = []; let cutN = 0; const cutAt = []; let cupsOut = 0
  let marg = 1e9, margAt = 0; const steelN = [], ballT = []; let ids = null
  for (let f = 6120; f <= 6181; f++) {
    const at = (t) => { const fr = st.frameAt(t); const v = { ...st.page.camera('film', t), fov: view.fov ?? st.page.camera('film', t).fov }; const pts = [1, 2, 3].map((n) => { const c = fr.list.find((s) => s.id === 'bumper.office.bumper.' + n); return projectPage(v, c.x + c.w / 2, c.y + c.h / 2, c.z0) }); const b = fr.list.find((s) => s.id === 'ball.clear'); const q = projectPage(v, b.x + b.w / 2, b.y + b.h / 2, b.z0 + b.w / 2); return { pts, q, r: q.pxPerUnit * b.w / 2 } }
    const a = at((f - 4758) / 60), b = at((f - 4758 + 0.5) / 60)
    { const fr = st.frameAt((f - 4758) / 60); const v = st.page.camera('film', (f - 4758) / 60); if (!ids) ids = fr.list.filter((x) => /ball/.test(x.id)).map((x) => x.id).join(' '); let n = 0; for (const b of fr.list.filter((x) => /^ball\.(?!clear)/.test(x.id) && !/trail|halo|shadow/.test(x.id))) { const q = projectPage(v, b.x + b.w / 2, b.y + b.h / 2, b.z0 + b.w / 2); const e = projectPage(v, b.x + b.w, b.y + b.h / 2, b.z0 + b.w / 2); const r = Math.hypot(e.x - q.x, e.y - q.y); if (2 * r >= 80 && q.x > 0 && q.x < 1920 && q.y > 0 && q.y < 1080) n++ } steelN.push(n) }
    ballT.push(Math.hypot(b.q.x - a.q.x, b.q.y - a.q.y))
    trav.push(Math.max(...a.pts.map((p, i) => Math.hypot(b.pts[i].x - p.x, b.pts[i].y - p.y))))
    wide.push(2 * a.r)
    for (const e of [a, b]) { const m = Math.min(e.q.x - e.r, 1920 - e.q.x - e.r, e.q.y - e.r, 1080 - e.q.y - e.r); if (m < marg) { marg = m; margAt = f } }
    if ([a, b].some((e) => e.q.x - e.r < 0 || e.q.x + e.r > 1920 || e.q.y - e.r < 0 || e.q.y + e.r > 1080)) { cutN++; cutAt.push(f) }
    if (a.pts.some((p) => p.x < 0 || p.x > 1920 || p.y < 0 || p.y > 1080)) cupsOut++
  }
  const s = trav.slice().sort((x, y) => x - y), w = wide.slice().sort((x, y) => x - y)
  console.log('IDS ' + ids); console.log('STEEL of 80 px or more, middle in frame, by frame from 6120: ' + steelN.join('')); console.log('TOP3 ' + s.slice(-3).map((x) => x.toFixed(1) + ' at ' + (6120 + trav.indexOf(x))).join(', ') + ' | over 15 without 6181: ' + trav.slice(0, -1).filter((x) => x > 15).length); { const bt = ballT.slice(0, -1).sort((x, y) => x - y); const ct = trav.slice(0, -1).sort((x, y) => x - y); const md = (a) => a[Math.floor(a.length / 2)].toFixed(0), p9 = (a) => a[Math.floor(a.length * 0.9)].toFixed(0), mx = (a) => a[a.length - 1].toFixed(0); const sharper = ballT.slice(0, -1).filter((x, i) => x < trav[i]).length; console.log('MID ' + JSON.stringify(view) + ' ' + JSON.stringify(set) + ' | ball travel med ' + md(bt) + ' p90 ' + p9(bt) + ' max ' + mx(bt) + ' | cups travel med ' + md(ct) + ' p90 ' + p9(ct) + ' max ' + mx(ct) + ' | ball travels less than cups on ' + sharper + ' of ' + bt.length + ' | ball px ' + w[0].toFixed(0) + ' to ' + w[w.length - 1].toFixed(0) + ' med ' + w[Math.floor(w.length / 2)].toFixed(0) + ' | cut ' + cutN + ' | least margin ' + marg.toFixed(0) + ' at ' + margAt) }
  console.log('MARGIN least ' + marg.toFixed(0) + ' px at ' + margAt + ' of ' + trav.length + ' frames'); console.log('SW ' + JSON.stringify(view) + ' ' + JSON.stringify(set) + ' | travel median ' + s[Math.floor(s.length/2)].toFixed(0) + ' p90 ' + s[Math.floor(s.length*0.9)].toFixed(0) + ' max ' + s[s.length-1].toFixed(0) + ' (frame ' + (6121 + trav.indexOf(s[s.length-1]) - 1) + ') over 15: ' + s.filter((x) => x > 15).length + ' | ball cut ' + cutN + (cutN ? ' at ' + cutAt.slice(0, 8).join(' ') : '') + ' | ball px ' + w[0].toFixed(0) + ' to ' + w[59].toFixed(0) + ' median ' + w[30].toFixed(0) + ' | frames with a cup foot out: ' + cupsOut)
}
await close()
