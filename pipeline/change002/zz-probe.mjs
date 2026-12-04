// Scratch tool, never committed: which lens every shutter sample of a film frame has, read from the hook in keepLens (scratch too). Draw calls are switched off after the control frame.
import fs from 'node:fs'
import { args } from '../../tools/lib/paths.mjs'
import { openSession } from '../../tools/lib/capture.mjs'

const a = args()
const session = await openSession({ format: 'preview', assets: 'full' })
const out = {}
const one = async (frame, key) => {
  const t0 = Date.now()
  const rows = await session.page.evaluate(async (f) => {
    globalThis.__rows = []
    await window.showcase.renderFilmFrame(f, 'final')
    const r = globalThis.__rows
    globalThis.__rows = null
    return r
  }, frame)
  out[key] = rows
  console.log(`frame ${key} ${Date.now() - t0} ms, ${rows.length} entries`)
  fs.writeFileSync(String(a.out), JSON.stringify(out))
}
try {
  const control = Number(a.control)
  await one(control, `${control}-drawn`)
  await session.page.evaluate(() => {
    for (const C of [globalThis.WebGL2RenderingContext, globalThis.WebGLRenderingContext]) if (C) for (const n of ['drawElements', 'drawArrays', 'drawArraysInstanced', 'drawElementsInstanced', 'drawRangeElements']) C.prototype[n] = function () {}
  })
  await one(control, `${control}-undrawn`)
  for (const frame of String(a.frames).split(',').map(Number)) await one(frame, String(frame))
  if (session.problems.length) console.log(session.problems.slice(0, 5).join('\n'))
} finally {
  await session.close()
}
