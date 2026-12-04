// scratch: the layout and the flight law of the take, loaded from a checkout of the builder's lay (its root in the word FINDROOT), for the finders here
import { createServer } from 'vite'
import { readFileSync } from 'node:fs'
export const root = process.env.FINDROOT
const server = await createServer({ root, configFile: root + '/vite.config.ts', server: { middlewareMode: true, hmr: false, watch: null, ws: false }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true, include: [] } })
export const L = await server.ssrLoadModule('/src/table/layout.ts')
export const { makeSim } = await import(root + '/pipeline/change002/pinball-sim.mjs')
export const plan = (file) => Object.fromEntries(Object.entries(JSON.parse(readFileSync(root + '/src/scenes/pinball/' + file, 'utf8'))).map(([k, v]) => [k, v.v]))
export const done = () => server.close()
export const f3 = (v) => Math.round(v * 1000) / 1000
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1]]
export const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k]
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1]
export const len = (a) => Math.hypot(a[0], a[1])
export const unit = (a) => [a[0] / len(a), a[1] / len(a)]
export const deg = 180 / Math.PI
export const root1 = (f, lo, hi) => { let a = f(lo); for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2, x = f(m); if (a * x <= 0) hi = m; else { lo = m; a = x } } return (lo + hi) / 2 }
