import fs from 'node:fs'
import path from 'node:path'
import { args, config } from '../../tools/lib/paths.mjs'
import { openSession, renderJob } from '../../tools/lib/capture.mjs'
import { filmPlan } from '../../tools/lib/film-plan.mjs'
const a = args()
const plan = filmPlan(config())
const out = String(a.out)
fs.mkdirSync(out, { recursive: true })
const unit = plan.units.find((u) => u.id === 'boss')
const times = String(a.times).split(',').map(Number)
const install = () => {
  const app = window.__app
  let proto = Object.getPrototypeOf(app.view.scene)
  while (proto && !Object.prototype.hasOwnProperty.call(proto, 'onBeforeRender')) proto = Object.getPrototypeOf(proto)
  const where = (o) => { const p = []; let x = o; while (x && x.parent) { p.unshift(`${x.name || x.type}.${x.parent.children.indexOf(x)}`); x = x.parent } return p.join('/') }
  window.__ord = []
  proto.onBeforeRender = function (_r, _scene, _camera, geometry, material) {
    if (!material || !material.transparent) return
    const s = this.isInstancedMesh ? this.boundingSphere : geometry.boundingSphere
    window.__ord.push([where(this), this.renderOrder, this.isInstancedMesh ? 1 : 0, this.frustumCulled ? 1 : 0, s ? [s.center.x, s.center.y, s.center.z, s.radius].map((n) => Math.round(n * 10) / 10) : null, this.userData.order === undefined ? 0 : 1])
  }
}
const session = await openSession({ format: 'preview', assets: 'full' })
try {
  await session.page.evaluate(install)
  for (const t of times) {
    const frame = Math.min(unit.last, unit.first + Math.round(t * plan.fps))
    await session.page.evaluate(() => { window.__ord = [] })
    await renderJob(session, { kind: 'film', frame, tier: 'draft' })
    const ord = await session.page.evaluate(() => window.__ord)
    fs.writeFileSync(path.join(out, `t${t.toFixed(2)}.json`), JSON.stringify(ord))
    console.log(`second ${t} frame ${frame}: ${ord.length}`)
  }
} finally {
  await session.close()
}
